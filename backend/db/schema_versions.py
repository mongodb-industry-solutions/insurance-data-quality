"""Schema versions: every published change to the validation rules is recorded in the "schemas" collection.

Each document is {version, jsonSchema, createdAt, createdBy, scope, changes}. Versions start at 1 (the rules the
platform starts with, recorded the first time they are needed) and go up by one with every published change.
This module does not import the other db modules, so the loader can use it without a circular import.
"""

import json
import os
from datetime import datetime, timezone

from db.mdb import MongoDBConnector

SCHEMAS_COLLECTION_DEFAULT = "schemas"
BASELINE_AUTHOR = {"name": "System", "role": None, "email": None}


def schemas_collection_name() -> str:
    return os.getenv("SCHEMASCOLLECTION") or SCHEMAS_COLLECTION_DEFAULT


def _live_json_schema(connector):
    """The $jsonSchema validator currently set on the policies collection, or None."""
    name = os.getenv("POLICIESCOLLECTION")
    for info in connector.db.list_collections(filter={"name": name}):
        return (info.get("options", {}).get("validator") or {}).get("$jsonSchema")
    raise LookupError(f"collection {name!r} not found")


def ensure_baseline(connector) -> None:
    """Record the rules currently on the live collection as version 1 if no version exists yet."""
    schemas = connector.get_collection(schemas_collection_name())
    if schemas.count_documents({}, limit=1) > 0:
        return
    json_schema = _live_json_schema(connector)
    if json_schema is None:
        return  # nothing to record; the Data Model tab already reports "no validation rules"
    schemas.update_one(
        {"version": 1},
        {
            "$setOnInsert": {
                "version": 1,
                "jsonSchema": json_schema,
                "createdAt": datetime.now(timezone.utc),
                "createdBy": BASELINE_AUTHOR,
                "scope": None,
                "changes": [],
            }
        },
        upsert=True,
    )


def current_version(connector) -> int:
    """The highest recorded version (recording the baseline v1 first if needed). 1 if nothing can be recorded."""
    ensure_baseline(connector)
    latest = connector.get_collection(schemas_collection_name()).find_one(sort=[("version", -1)], projection={"version": 1})
    return latest["version"] if latest else 1


def record_version(connector, json_schema: dict, changes: list, author: dict, scope) -> int:
    """Insert the next version and return its number."""
    version = current_version(connector) + 1
    connector.get_collection(schemas_collection_name()).insert_one(
        {
            "version": version,
            "jsonSchema": json_schema,
            "createdAt": datetime.now(timezone.utc),
            "createdBy": author,
            "scope": scope,
            "changes": changes,
        }
    )
    return version


def list_schema_versions() -> list:
    """Every recorded version, newest first, with its metadata but without the full jsonSchema."""
    connector = MongoDBConnector(database_name=os.getenv("DATABASE"))
    try:
        ensure_baseline(connector)
        docs = connector.get_collection(schemas_collection_name()).find({}, {"jsonSchema": 0}).sort("version", -1)
        return [
            {**{k: v for k, v in d.items() if k != "_id"}, "createdAt": d["createdAt"].isoformat()} for d in docs
        ]
    finally:
        connector.client.close()


# ---------- Diff between two schemas (backend port of the frontend's diffSchemas) ----------

_TYPE_LABEL = {
    "string": "Text",
    "int": "Whole number",
    "long": "Whole number",
    "double": "Number",
    "decimal": "Decimal number",
    "date": "Date",
    "bool": "True / false",
    "object": "Group of fields",
    "array": "List",
}


def _types(node) -> tuple:
    raw = node.get("bsonType")
    types = [] if raw is None else (raw if isinstance(raw, list) else [raw])
    return next((t for t in types if t != "null"), None), "null" in types


def _summarize(node: dict, required: bool) -> str:
    main, nullable = _types(node)
    values = node.get("enum") if isinstance(node.get("enum"), list) else None
    parts = [_TYPE_LABEL.get(main, main) if main else ("Choice" if values else "Any type")]
    if values:
        parts.append("values: " + ", ".join(str(v) for v in values))
    if node.get("pattern"):
        parts.append(f"Text matching: {node['pattern']}")
    lo, hi = node.get("minimum"), node.get("maximum")
    if lo is not None and hi is not None:
        parts.append(f"Between {lo} and {hi}")
    elif lo is not None:
        parts.append(f"At least {lo}")
    elif hi is not None:
        parts.append(f"At most {hi}")
    if main == "object" and node.get("properties"):
        parts.append(f"{len(node['properties'])} fields inside")
    if main == "array" and (node.get("items") or {}).get("properties"):
        parts.append("A list of grouped items")
    if nullable:
        parts.append("Can be empty")
    if required:
        parts.append("required")
    return " · ".join(parts)


def _index_fields(schema: dict) -> dict:
    """{field path: (summary, comparable form)} for every field, walking into groups and lists of groups."""
    fields = {}

    def visit(node, path):
        required = set(node.get("required") or [])
        for name, child in (node.get("properties") or {}).items():
            child_path = f"{path}.{name}" if path else name
            fields[child_path] = (
                _summarize(child, name in required),
                json.dumps([child, name in required], sort_keys=True, default=str),
            )
            main, _ = _types(child)
            if main == "object" and child.get("properties"):
                visit(child, child_path)
            elif main == "array" and (child.get("items") or {}).get("properties"):
                visit(child["items"], f"{child_path}[]")

    visit(schema, "")
    return fields


def diff_schemas(before: dict, after: dict) -> list:
    """Fields added or changed between two schemas: [{path, kind: "added"|"changed", before, after}]."""
    was, now = _index_fields(before), _index_fields(after)
    changes = []
    for path, (text, key) in now.items():
        if path not in was:
            changes.append({"path": path, "kind": "added", "before": None, "after": text})
        elif was[path][1] != key:
            changes.append({"path": path, "kind": "changed", "before": was[path][0], "after": text})
    return changes
