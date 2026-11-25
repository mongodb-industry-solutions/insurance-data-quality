import os
from datetime import datetime, timezone

from pymongo.errors import WriteError

from db.mdb import MongoDBConnector
from db.policy_loader import _document_to_raw_row, _to_json

# sourceFile label for quarantine rows that came from live policies failing a changed rule.
LIVE_RECHECK_SOURCE = "Live policies (re-check)"


def _collection_options(connector, name: str) -> dict:
    """Return the options (validator, validationLevel, validationAction) of a collection."""
    for info in connector.db.list_collections(filter={"name": name}):
        return info.get("options", {})
    raise LookupError(f"collection {name!r} not found")


def get_schema_rules() -> dict:
    """Return the schema validation rules currently set on the policies (live) collection.

    Returns:
        dict: {"collection", "hasValidator", "validationLevel", "validationAction", "jsonSchema"}.
        jsonSchema is the $jsonSchema document, or None if the collection has no validator.
    """
    name = os.getenv("POLICIESCOLLECTION")
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        options = _collection_options(connector, name)
    finally:
        connector.client.close()

    json_schema = (options.get("validator") or {}).get("$jsonSchema")
    return {
        "collection": name,
        "hasValidator": json_schema is not None,
        "validationLevel": options.get("validationLevel", "strict"),
        "validationAction": options.get("validationAction", "error"),
        "jsonSchema": _to_json(json_schema) if json_schema is not None else None,
    }


def _check_schema_shape(json_schema) -> None:
    if not isinstance(json_schema, dict) or json_schema.get("bsonType") != "object":
        raise ValueError('The schema must be an object with "bsonType": "object".')


def preview_schema_impact(json_schema: dict) -> dict:
    """Count the live policies that would fail the given schema, without changing anything.

    Returns:
        dict: {"total": policies stored, "failing": how many break the schema, "failingIds": up to 20 IDs}.
    """
    _check_schema_shape(json_schema)
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        policies = connector.get_collection(os.getenv("POLICIESCOLLECTION"))
        fails = {"$nor": [{"$jsonSchema": json_schema}]}
        return {
            "total": policies.count_documents({}),
            "failing": policies.count_documents(fails),
            "failingIds": [doc["_id"] for doc in policies.find(fails, {"_id": 1}).limit(20)],
        }
    finally:
        connector.client.close()


def recheck_live_policies() -> dict:
    """Check every live policy against the schema rules now set on the collection.

    A policy that fails is moved to the quarantine collection (as a spreadsheet-style row, with the reason
    MongoDB gives) and removed from the live collection, so it can be reviewed and fixed like any other
    blocked row. Policies that pass are left untouched.

    Returns:
        dict: {"checked": policies examined, "moved": how many were quarantined, "ids": up to 20 IDs}.
    """
    schema = get_schema_rules()["jsonSchema"]
    quarantine_name = os.getenv("QUARANTINECOLLECTION")
    if not quarantine_name:
        raise ValueError("QUARANTINECOLLECTION is not set.")

    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        policies = connector.get_collection(os.getenv("POLICIESCOLLECTION"))
        quarantine = connector.get_collection(quarantine_name)
        checked = policies.count_documents({})
        if schema is None:
            return {"checked": checked, "moved": 0, "ids": []}

        failing = list(policies.find({"$nor": [{"$jsonSchema": schema}]}))
        moved = []
        for doc in failing:
            failure = {"reason": "Does not meet the current schema rules", "details": None}
            try:
                # Writing the unchanged document back makes MongoDB validate it and explain what is wrong.
                policies.replace_one({"_id": doc["_id"]}, doc)
            except WriteError as e:
                failure = {
                    "reason": (e.details or {}).get("errmsg", str(e)),
                    "details": ((e.details or {}).get("errInfo") or {}).get("details"),
                }

            fields = {
                "rawRow": _document_to_raw_row(doc),
                "failure": failure,
                "quarantinedAt": datetime.now(timezone.utc),
            }
            existing = quarantine.find_one({"sourceFile": LIVE_RECHECK_SOURCE, "rawRow.Policy_ID": doc["_id"]})
            if existing:
                quarantine.update_one({"_id": existing["_id"]}, {"$set": fields})
            else:
                quarantine.insert_one(
                    {**fields, "sourceFile": LIVE_RECHECK_SOURCE, "sourceRow": None, "review": {"status": "pending"}}
                )
            # Only removed from the live collection once it is safely in quarantine.
            policies.delete_one({"_id": doc["_id"]})
            moved.append(doc["_id"])
        return {"checked": checked, "moved": len(moved), "ids": moved[:20]}
    finally:
        connector.client.close()


def update_schema_rules(json_schema: dict) -> dict:
    """Replace the $jsonSchema validator of the policies (live) collection.

    The validation level and action already set on the collection are kept. Existing documents are not
    re-validated; the new rules apply to inserts and updates from now on.

    Returns:
        dict: the rules as stored after the change (same shape as get_schema_rules).
    """
    _check_schema_shape(json_schema)

    name = os.getenv("POLICIESCOLLECTION")
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        options = _collection_options(connector, name)
        connector.db.command(
            "collMod",
            name,
            validator={"$jsonSchema": json_schema},
            validationLevel=options.get("validationLevel", "strict"),
            validationAction=options.get("validationAction", "error"),
        )
    finally:
        connector.client.close()
    return get_schema_rules()
