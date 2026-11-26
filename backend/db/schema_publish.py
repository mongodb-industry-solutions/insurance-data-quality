"""Publishing a schema change: validate, record the new version, apply the rules and re-process the data.

The whole flow lives here so the frontend only asks for the status and then confirms.
"""

import os

from db.mdb import MongoDBConnector
from db.policy_loader import clear_policies, load_policies_from_excel, recheck_all_quarantined
from db.schema_rules import _check_schema_shape, get_schema_rules, update_schema_rules
from db.schema_versions import current_version, diff_schemas, ensure_baseline, record_version

SCOPE_ALL = "all"
SCOPE_QUARANTINE = "quarantine"
SCOPES = (SCOPE_ALL, SCOPE_QUARANTINE)


def _counts(connector) -> tuple:
    quarantine_name = os.getenv("QUARANTINECOLLECTION")
    live = connector.get_collection(os.getenv("POLICIESCOLLECTION")).count_documents({})
    quarantined = connector.get_collection(quarantine_name).count_documents({})
    return live, quarantined


def get_publish_status() -> dict:
    """What the user needs to know before saving a schema change.

    Returns:
        dict: {"currentVersion", "nextVersion", "liveCount", "quarantineCount", "hasData"}.
    """
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        version = current_version(connector)  # also records the baseline v1 if needed
        live, quarantined = _counts(connector)
    finally:
        connector.client.close()
    return {
        "currentVersion": version,
        "nextVersion": version + 1,
        "liveCount": live,
        "quarantineCount": quarantined,
        "hasData": live + quarantined > 0,
    }


def publish_schema(json_schema: dict, scope: str | None, author: dict) -> dict:
    """Publish a new schema version.

    - No changes against the current rules: ValueError, nothing happens.
    - Both collections empty: the rules are applied and the spreadsheet is ingested (scope is ignored).
    - Data exists: scope is required. "all" resets both collections and ingests again under the new rules;
      "quarantine" applies the rules and re-validates only the quarantined rows, leaving live policies as they are.

    The rules are applied (and the version recorded) before any data is touched, so an invalid schema fails
    without deleting anything.

    Returns:
        dict: {"version", "scope", "changes", plus "ingestion" or "quarantineRecheck"}.
    """
    _check_schema_shape(json_schema)
    if scope is not None and scope not in SCOPES:
        raise ValueError(f"scope must be one of {', '.join(SCOPES)}.")

    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        ensure_baseline(connector)
        current = get_schema_rules()["jsonSchema"]
        changes = diff_schemas(current, json_schema) if current else []
        if not changes:
            raise ValueError("There are no changes to the rules, so no new version was created.")

        live, quarantined = _counts(connector)
        has_data = live + quarantined > 0
        if has_data and scope is None:
            raise ValueError('The database has data: choose scope "all" or "quarantine".')
        effective_scope = scope if has_data else SCOPE_ALL

        update_schema_rules(json_schema)
        version = record_version(connector, json_schema, changes, author, effective_scope if has_data else None)
    finally:
        connector.client.close()

    result = {"version": version, "scope": effective_scope, "changes": changes}
    if effective_scope == SCOPE_ALL:
        if has_data:
            clear_policies()
        result["ingestion"] = load_policies_from_excel(schema_version=version)
    else:
        result["quarantineRecheck"] = recheck_all_quarantined(version, author)
    return result
