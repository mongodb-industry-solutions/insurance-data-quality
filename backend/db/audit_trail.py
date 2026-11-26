"""Audit trail of the work done on quarantined rows.

One document per row, in the "audit_trail" collection, that follows the row from quarantine until it is
released to the live collection (and stays afterwards). Every edit and every re-check is appended to the
document's `events` list, so a failed attempt followed by a new edit ends up in the same trail:

    {key, sourceFile, sourceRow, policyId, quarantineId, status: "open" | "released", createdAt, updatedAt,
     events: [{at, actor: {name, role, email}, type: "edited", changes: [{field, before, after}]},
              {at, actor, type: "recheck", outcome: "released" | "still_blocked", reason, schemaVersion}]}

The quarantine _id is deleted on release and the live _id (the Policy_ID) can be edited during review, so
neither identifies the row. The key is the row's origin instead: "<sourceFile>#<sourceRow>". Rows that came
from a live policy failing a changed rule have no source row, so they use "<sourceFile>#<Policy_ID at the
first event>", which is then stored on the quarantine entry as `auditKey` so later edits keep the same key.
"""

import os
from datetime import datetime, timezone

UNKNOWN_ACTOR = {"name": "Unknown", "role": None, "email": None}


def audit_collection_name() -> str:
    return os.getenv("AUDITCOLLECTION") or "audit_trail"


def list_audit_trails() -> list:
    """Every audit trail, most recently updated first, as JSON-friendly dicts."""
    # Imported here: policy_loader imports this module, so a top-level import would be circular.
    from db.mdb import MongoDBConnector
    from db.policy_loader import _to_json

    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        docs = list(connector.get_collection(audit_collection_name()).find({}).sort("updatedAt", -1))
    finally:
        connector.client.close()
    return [_to_json(d) for d in docs]


def _audit_key(entry: dict) -> str:
    if entry.get("auditKey"):
        return entry["auditKey"]
    if entry.get("sourceRow") is not None:
        return f"{entry.get('sourceFile')}#{entry['sourceRow']}"
    return f"{entry.get('sourceFile')}#{(entry.get('rawRow') or {}).get('Policy_ID')}"


def log_events(connector, entry: dict, events: list, status: str = "open", policy_id=None) -> None:
    """Append events to the trail of a quarantine entry (creating the trail on first use).

    Each event needs `type`; `at` is added here. `entry` is the quarantine document as it was before the
    change being logged, so the key is taken from the row's original identity.
    """
    key = _audit_key(entry)
    now = datetime.now(timezone.utc)
    stamped = [{"at": now, **event} for event in events]
    raw_policy_id = policy_id if policy_id is not None else (entry.get("rawRow") or {}).get("Policy_ID")

    connector.get_collection(audit_collection_name()).update_one(
        {"key": key},
        {
            "$setOnInsert": {
                "key": key,
                "sourceFile": entry.get("sourceFile"),
                "sourceRow": entry.get("sourceRow"),
                "createdAt": now,
            },
            "$set": {"policyId": raw_policy_id, "quarantineId": entry["_id"], "status": status, "updatedAt": now},
            "$push": {"events": {"$each": stamped}},
        },
        upsert=True,
    )

    if not entry.get("auditKey") and entry.get("sourceRow") is None:
        # Pin the key: the Policy_ID in rawRow may be edited later in the review.
        connector.get_collection(os.getenv("QUARANTINECOLLECTION")).update_one(
            {"_id": entry["_id"]}, {"$set": {"auditKey": key}}
        )
