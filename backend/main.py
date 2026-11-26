from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.cors import CORSMiddleware
from fastapi import APIRouter
import uvicorn

from dotenv import load_dotenv

from pydantic import BaseModel

from db.policy_loader import (
    clear_policies,
    list_policies,
    list_quarantined,
    load_policies_from_excel,
    recheck_quarantined_row,
    update_quarantined_row,
)
from db.audit_trail import UNKNOWN_ACTOR, list_audit_trails
from db.schema_publish import get_publish_status, publish_schema
from db.schema_rules import get_schema_rules, preview_schema_impact, recheck_live_policies
from db.schema_versions import list_schema_versions

load_dotenv()

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

router = APIRouter()

@app.get("/")
async def read_root(request: Request):
    return {"message":"Server is running"}

@app.post("/policies/load")
def load_policies():
    # Sync endpoint: FastAPI runs it in a threadpool, so the blocking Excel/MongoDB work doesn't stall the event loop.
    try:
        return load_policies_from_excel()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load policies: {e}")

@app.get("/policies")
def get_policies():
    try:
        return list_policies()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list policies: {e}")

@app.get("/policies/quarantine")
def get_quarantined():
    try:
        return list_quarantined()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list quarantined rows: {e}")

class Actor(BaseModel):
    # Who is doing the action (the profile selected in the frontend; there is no real login).
    name: str
    role: str | None = None
    email: str | None = None

def _actor(actor: Actor | None) -> dict:
    return actor.model_dump() if actor else UNKNOWN_ACTOR

class QuarantineUpdate(BaseModel):
    rawRow: dict
    actor: Actor | None = None

class ActorBody(BaseModel):
    actor: Actor | None = None

@app.patch("/policies/quarantine/{doc_id}")
def patch_quarantined(doc_id: str, body: QuarantineUpdate):
    try:
        return update_quarantined_row(doc_id, body.rawRow, _actor(body.actor))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update quarantined row: {e}")

@app.post("/policies/quarantine/{doc_id}/recheck")
def recheck_quarantined(doc_id: str, body: ActorBody | None = None):
    # Re-runs the checks on an edited row; if it passes it moves to the live policies collection.
    try:
        return recheck_quarantined_row(doc_id, _actor(body.actor if body else None))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to re-check the quarantined row: {e}")

@app.get("/audit-trail")
def get_audit_trail():
    # One trail per quarantined row: every edit and re-check, from quarantine until (and after) release.
    try:
        return list_audit_trails()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list the audit trail: {e}")

@app.get("/schema")
def get_schema():
    # The schema validation rules currently set on the live policies collection.
    try:
        return get_schema_rules()
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read the schema rules: {e}")

class SchemaUpdate(BaseModel):
    jsonSchema: dict

@app.get("/schema/publish-status")
def schema_publish_status():
    # Current/next schema version and whether the database already holds data (decides if the user must pick a scope).
    try:
        return get_publish_status()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to read the schema publish status: {e}")

class SchemaPublish(BaseModel):
    jsonSchema: dict
    scope: str | None = None  # "all" | "quarantine"; required only when the database already has data
    actor: Actor | None = None

@app.post("/schema/publish")
def publish_schema_version(body: SchemaPublish):
    # Records a new version in the "schemas" collection, applies the rules and re-processes the data per scope.
    # There is intentionally no endpoint that changes the rules without creating a version.
    try:
        return publish_schema(body.jsonSchema, body.scope, _actor(body.actor))
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to publish the schema version: {e}")

@app.get("/schema/versions")
def schema_versions():
    # Version history, newest first (without the full schema, which can be large).
    try:
        return list_schema_versions()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to list the schema versions: {e}")

@app.post("/schema/preview")
def preview_schema(body: SchemaUpdate):
    # Read only: how many live policies would fail the given schema.
    try:
        return preview_schema_impact(body.jsonSchema)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to preview the schema change: {e}")

@app.post("/schema/recheck-live")
def recheck_live():
    # Checks every live policy against the current rules; failing ones move to quarantine.
    try:
        return recheck_live_policies()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to re-check the live policies: {e}")

@app.delete("/policies")
def delete_all_policies():
    try:
        # Full demo reset: live policies, quarantine, schema version history and audit trail.
        return clear_policies(full_reset=True)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear policies: {e}")

if __name__ == '__main__':
    uvicorn.run(
        'main:app', 
        host='127.0.0.1', 
        port=8080, 
        reload=True
    )