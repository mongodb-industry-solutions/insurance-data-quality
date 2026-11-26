import os
from datetime import datetime, timezone
from decimal import Decimal, InvalidOperation
from pathlib import Path

from bson import ObjectId
from bson.decimal128 import Decimal128
from dotenv import load_dotenv
from openpyxl import load_workbook
from pymongo import ReplaceOne, UpdateOne
from pymongo.errors import BulkWriteError, WriteError

from db.mdb import MongoDBConnector
from db.audit_trail import UNKNOWN_ACTOR, audit_collection_name, log_events
from db.schema_versions import current_version, schemas_collection_name

load_dotenv()

DEFAULT_EXCEL_PATH = (
    Path(__file__).resolve().parent.parent / "data" / "sample" / "acquired_block_policy_data.xlsx"
)
SHEET_NAME = "Migrated_Policies"

# Constants that are not in the spreadsheet; taken from data/sample/policydataModel.json
# SCHEMA_VERSION is only the fallback: documents are stamped with the version recorded in the schemas collection.
SCHEMA_VERSION = 1
SOURCE_SYSTEM = "LEGACY_PAS"
SCRIPT_VERSION = "smoker_map_v1"


def _date(value):
    """Excel date (or an ISO "YYYY-MM-DD" string typed in during review) -> UTC datetime (BSON Date), or None.

    Raises ValueError for text that is not a date; the row is then quarantined.
    """
    if value is None:
        return None
    if isinstance(value, str):
        text = value.strip()
        if text == "":
            return None
        value = datetime.fromisoformat(text)
    return datetime(value.year, value.month, value.day, tzinfo=timezone.utc)


def _decimal(value):
    """Excel number -> Decimal128 with two decimals, or None.

    Raises ValueError for values that are not numeric (e.g. "500K"); the row is then quarantined.
    """
    if value is None:
        return None
    try:
        return Decimal128(Decimal(str(value)).quantize(Decimal("0.01")))
    except InvalidOperation:
        raise ValueError(f"not a valid number: {value!r}")


def _row_to_document(row: dict, schema_version: int = SCHEMA_VERSION) -> dict:
    """Map one spreadsheet row to the policydataModel.json document shape, stamped with the schema version."""
    death = None
    if row["Death_Date"] is not None:
        death = {
            "date": _date(row["Death_Date"]),
            "causeCode": row["Cause_of_Death_Code"],
            "icdVersion": row["ICD_Version"],
        }

    return {
        # The collection's schema validation requires a string _id, so use the policy id.
        "_id": row["Policy_ID"],
        "policyId": row["Policy_ID"],
        "legacyPolicyNo": row["Legacy_Policy_No"],
        "schemaVersion": schema_version,
        "insured": {
            "insuredId": row["Insured_ID"],
            "gender": row["Gender"],
            "dateOfBirth": _date(row["Date_of_Birth"]),
        },
        "policy": {
            "productType": row["Product_Type"],
            "issueDate": _date(row["Issue_Date"]),
            "issueAge": row["Issue_Age"],
            "faceAmount": _decimal(row["Face_Amount"]),
            "annualPremium": _decimal(row["Annual_Premium"]),
            "status": row["Policy_Status"],
        },
        "underwriting": {
            "class": row["Underwriting_Class"],
            "examType": row["Medical_Exam_Type"],
            "smokerStatus": {
                "legacy": row["Smoker_Status_Legacy"],
                "migrated": row["Smoker_Status_Migrated"],
                "cotinineResult": row["Cotinine_Test_Result"],
            },
        },
        "death": death,
        "migration": {
            "batchDate": _date(row["Migration_Batch_Date"]),
            "sourceSystem": SOURCE_SYSTEM,
            "scriptVersion": SCRIPT_VERSION,
        },
        "dataQuality": {
            "status": "not_validated",
            "lastCheckedAt": None,
            "issues": [],
        },
    }


def _document_to_raw_row(doc: dict) -> dict:
    """Map a live policy document back to the spreadsheet-column shape used by quarantine rows.

    The reverse of _row_to_document, used when a live policy no longer passes the schema rules and has
    to go back to quarantine for review. Decimal128 amounts become plain numbers.
    """

    def number(value):
        return float(value.to_decimal()) if isinstance(value, Decimal128) else value

    insured = doc.get("insured") or {}
    policy = doc.get("policy") or {}
    underwriting = doc.get("underwriting") or {}
    smoker = underwriting.get("smokerStatus") or {}
    death = doc.get("death") or {}
    migration = doc.get("migration") or {}
    return {
        "Policy_ID": doc.get("_id"),
        "Legacy_Policy_No": doc.get("legacyPolicyNo"),
        "Insured_ID": insured.get("insuredId"),
        "Gender": insured.get("gender"),
        "Date_of_Birth": insured.get("dateOfBirth"),
        "Issue_Date": policy.get("issueDate"),
        "Issue_Age": policy.get("issueAge"),
        "Product_Type": policy.get("productType"),
        "Face_Amount": number(policy.get("faceAmount")),
        "Annual_Premium": number(policy.get("annualPremium")),
        "Policy_Status": policy.get("status"),
        "Smoker_Status_Legacy": smoker.get("legacy"),
        "Smoker_Status_Migrated": smoker.get("migrated"),
        "Underwriting_Class": underwriting.get("class"),
        "Medical_Exam_Type": underwriting.get("examType"),
        "Cotinine_Test_Result": smoker.get("cotinineResult"),
        "Death_Date": death.get("date"),
        "Cause_of_Death_Code": death.get("causeCode"),
        "ICD_Version": death.get("icdVersion"),
        "Migration_Batch_Date": migration.get("batchDate"),
    }


def _quarantine_entry(source_file, row_number, raw_row, reason, details=None) -> dict:
    """Build the fields stored in the quarantine collection for a row that failed to load."""
    return {
        "sourceFile": source_file,
        "sourceRow": row_number,
        "rawRow": raw_row,
        "failure": {"reason": reason, "details": details},
        "quarantinedAt": datetime.now(timezone.utc),
    }


def read_policies_from_excel(excel_path=DEFAULT_EXCEL_PATH, schema_version: int = SCHEMA_VERSION):
    """Read the Migrated_Policies sheet; documents are stamped with schema_version.

    Returns:
        tuple: (policies, quarantined). policies is a list of (row_number, raw_row, document);
        quarantined is a list of quarantine entries for rows that could not be mapped at all.
    """
    source_file = Path(excel_path).name
    workbook = load_workbook(excel_path, read_only=True, data_only=True)
    rows = workbook[SHEET_NAME].iter_rows(values_only=True)
    headers = next(rows)
    policies, quarantined = [], []
    for row_number, values in enumerate(rows, start=2):  # row 1 is the header
        if all(v is None for v in values):
            continue
        raw_row = dict(zip(headers, values))
        try:
            policies.append((row_number, raw_row, _row_to_document(raw_row, schema_version)))
        except Exception as e:
            quarantined.append(_quarantine_entry(source_file, row_number, raw_row, f"mapping error: {e!r}"))
    workbook.close()
    return policies, quarantined


def load_policies_from_excel(excel_path=DEFAULT_EXCEL_PATH, schema_version: int | None = None) -> dict:
    """Load the policies in the Excel file into MongoDB.

    Every document is stamped with schema_version (default: the latest version in the schemas collection).

    Documents are upserted by _id (the policyId), so calling this repeatedly does not create duplicates.
    Rows that cannot be mapped, or that MongoDB rejects (e.g. schema validation), are sent as-is
    (the raw spreadsheet row) to the quarantine collection for a human reviewer.
    Connection settings come from MONGODB_URI, DATABASE, POLICIESCOLLECTION and QUARANTINECOLLECTION.

    Returns:
        dict: counts of rows read, inserted, updated and quarantined.
    """
    quarantine_name = os.getenv("QUARANTINECOLLECTION")
    if not quarantine_name:
        raise ValueError("QUARANTINECOLLECTION is not set.")

    if schema_version is None:
        version_connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
        try:
            schema_version = current_version(version_connector)
        finally:
            version_connector.client.close()

    source_file = Path(excel_path).name
    policies, quarantined = read_policies_from_excel(excel_path, schema_version)
    read_count = len(policies) + len(quarantined)

    inserted = updated = 0
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        if policies:
            collection = connector.get_collection(os.getenv("POLICIESCOLLECTION"))
            try:
                result = collection.bulk_write(
                    [ReplaceOne({"_id": doc["_id"]}, doc, upsert=True) for _, _, doc in policies],
                    ordered=False,
                )
                inserted, updated = result.upserted_count, result.modified_count
            except BulkWriteError as e:
                inserted, updated = e.details["nUpserted"], e.details["nModified"]
                for write_error in e.details["writeErrors"]:
                    row_number, raw_row, _ = policies[write_error["index"]]
                    quarantined.append(
                        _quarantine_entry(
                            source_file,
                            row_number,
                            raw_row,
                            write_error["errmsg"],
                            (write_error.get("errInfo") or {}).get("details"),
                        )
                    )

        if quarantined:
            # Upsert by source row so re-running the load does not duplicate entries or reset a
            # review that has already started.
            connector.get_collection(quarantine_name).bulk_write(
                [
                    UpdateOne(
                        {"sourceFile": q["sourceFile"], "sourceRow": q["sourceRow"]},
                        {"$set": q, "$setOnInsert": {"review": {"status": "pending"}}},
                        upsert=True,
                    )
                    for q in quarantined
                ]
            )
    finally:
        connector.client.close()

    return {
        "read": read_count,
        "inserted": inserted,
        "updated": updated,
        "quarantined": len(quarantined),
    }


def clear_policies(full_reset: bool = False) -> dict:
    """Delete every document in the policies and quarantine collections.

    Uses delete_many rather than drop, so the collections' schema validation and indexes are kept.
    With full_reset the schema version history and the audit trail are cleared too (a full demo reset); the
    next version check records the rules in place at that moment as version 1 again.

    Returns:
        dict: the number of documents deleted from each collection (schemasDeleted and auditDeleted only
        with full_reset).
    """
    quarantine_name = os.getenv("QUARANTINECOLLECTION")
    if not quarantine_name:
        raise ValueError("QUARANTINECOLLECTION is not set.")

    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        deleted = connector.delete_many(os.getenv("POLICIESCOLLECTION"), {})
        quarantine_deleted = connector.delete_many(quarantine_name, {})
        result = {"deleted": deleted, "quarantineDeleted": quarantine_deleted}
        if full_reset:
            result["schemasDeleted"] = connector.delete_many(schemas_collection_name(), {})
            result["auditDeleted"] = connector.delete_many(audit_collection_name(), {})
    finally:
        connector.client.close()
    return result


def _to_json(value):
    """Recursively convert BSON values (ObjectId, Decimal128, datetime) into JSON-friendly ones."""
    if isinstance(value, dict):
        return {k: _to_json(v) for k, v in value.items()}
    if isinstance(value, list):
        return [_to_json(v) for v in value]
    if isinstance(value, Decimal128):
        return str(value.to_decimal())
    if isinstance(value, datetime):
        return value.date().isoformat() if value.time() == datetime.min.time() else value.isoformat()
    if isinstance(value, ObjectId):
        return str(value)
    return value


def list_policies() -> list:
    """Return every document in the policies (live) collection."""
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        docs = connector.find(os.getenv("POLICIESCOLLECTION"), {})
    finally:
        connector.client.close()
    return [_to_json(d) for d in docs]


def list_quarantined() -> list:
    """Return every document in the quarantine collection."""
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        docs = connector.find(os.getenv("QUARANTINECOLLECTION"), {})
    finally:
        connector.client.close()
    return [_to_json(d) for d in docs]


def _coerce_like(existing, new):
    """Convert an edited string back to the type of the value it replaces (date or number)."""
    if not isinstance(new, str):
        return new
    new = new.strip()
    if new == "":
        return None
    if isinstance(existing, datetime):
        return datetime.fromisoformat(new).replace(tzinfo=timezone.utc)
    if isinstance(existing, (int, float)) and not isinstance(existing, bool):
        try:
            return int(new) if isinstance(existing, int) else float(new)
        except ValueError:
            return new  # still invalid; the row stays quarantined on the next load
    return new


def update_quarantined_row(doc_id: str, raw_row: dict, actor: dict | None = None) -> dict:
    """Update the raw spreadsheet fields of a quarantined row.

    Values are coerced back to the type of the stored value (dates, numbers). The fields that actually
    changed are recorded in the row's audit trail, with the actor who made them.

    Returns:
        dict: the updated quarantine document.
    """
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        collection = connector.get_collection(os.getenv("QUARANTINECOLLECTION"))
        existing = collection.find_one({"_id": ObjectId(doc_id)})
        if existing is None:
            raise LookupError(f"quarantined row {doc_id} not found")
        current = existing.get("rawRow", {})
        coerced = {k: _coerce_like(current.get(k), v) for k, v in raw_row.items()}
        changes = {f"rawRow.{k}": v for k, v in coerced.items()}
        collection.update_one({"_id": existing["_id"]}, {"$set": changes})
        edited = [{"field": k, "before": current.get(k), "after": v} for k, v in coerced.items() if current.get(k) != v]
        if edited:
            log_events(connector, existing, [{"type": "edited", "actor": actor or UNKNOWN_ACTOR, "changes": edited}])
        updated = collection.find_one({"_id": existing["_id"]})
    finally:
        connector.client.close()
    return _to_json(updated)


def recheck_quarantined_row(doc_id: str, actor: dict | None = None) -> dict:
    """Run the checks again on a quarantined row and, if it now passes, release it to the live collection.

    The row's raw fields are mapped to a policy document and written to the policies collection, so the
    same schema validation applies as in the original load. On success the quarantine entry is removed.
    On failure the entry stays in quarantine and its failure (reason and details) is replaced with the
    new one, so the reviewer sees what is still wrong.

    Returns:
        dict: {"status": "released", "policyId": ...} or {"status": "still_blocked", "failure": {...}}.
    """
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        quarantine = connector.get_collection(os.getenv("QUARANTINECOLLECTION"))
        existing = quarantine.find_one({"_id": ObjectId(doc_id)})
        if existing is None:
            raise LookupError(f"quarantined row {doc_id} not found")
        return _recheck_row(connector, quarantine, existing, current_version(connector), actor)
    finally:
        connector.client.close()


def _recheck_row(connector, quarantine, existing: dict, schema_version: int, actor: dict | None = None) -> dict:
    """Try to release one quarantine entry to the live collection, stamped with schema_version.

    The outcome (released, or still blocked and why) is appended to the row's audit trail.
    """
    failure = None
    try:
        document = _row_to_document(existing.get("rawRow", {}), schema_version)
    except Exception as e:
        failure = {"reason": f"mapping error: {e!r}", "details": None}
    else:
        try:
            connector.get_collection(os.getenv("POLICIESCOLLECTION")).replace_one(
                {"_id": document["_id"]}, document, upsert=True
            )
        except WriteError as e:
            failure = {
                "reason": (e.details or {}).get("errmsg", str(e)),
                "details": ((e.details or {}).get("errInfo") or {}).get("details"),
            }

    if failure is None:
        # Logged before the entry is deleted, so the trail can still read the row's original identity.
        log_events(
            connector,
            existing,
            [{"type": "recheck", "actor": actor or UNKNOWN_ACTOR, "outcome": "released", "schemaVersion": schema_version}],
            status="released",
            policy_id=document["_id"],
        )
        quarantine.delete_one({"_id": existing["_id"]})
        return {"status": "released", "policyId": document["_id"]}

    log_events(
        connector,
        existing,
        [
            {
                "type": "recheck",
                "actor": actor or UNKNOWN_ACTOR,
                "outcome": "still_blocked",
                "reason": failure["reason"],
                "schemaVersion": schema_version,
            }
        ],
    )
    quarantine.update_one(
        {"_id": existing["_id"]},
        {"$set": {"failure": failure, "recheckedAt": datetime.now(timezone.utc)}},
    )
    return {"status": "still_blocked", "failure": _to_json(failure)}


def recheck_all_quarantined(schema_version: int, actor: dict | None = None) -> dict:
    """Re-validate every quarantined row against the current rules.

    Rows that now pass move to the live collection stamped with schema_version; the rest stay in quarantine
    with their updated failure reason. Live policies are not touched.

    Returns:
        dict: {"checked", "released", "stillBlocked"}.
    """
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        quarantine = connector.get_collection(os.getenv("QUARANTINECOLLECTION"))
        released = blocked = 0
        for existing in list(quarantine.find({})):
            if _recheck_row(connector, quarantine, existing, schema_version, actor)["status"] == "released":
                released += 1
            else:
                blocked += 1
        return {"checked": released + blocked, "released": released, "stillBlocked": blocked}
    finally:
        connector.client.close()


if __name__ == "__main__":
    print(load_policies_from_excel())
