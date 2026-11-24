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

class QuarantineUpdate(BaseModel):
    rawRow: dict

@app.patch("/policies/quarantine/{doc_id}")
def patch_quarantined(doc_id: str, body: QuarantineUpdate):
    try:
        return update_quarantined_row(doc_id, body.rawRow)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to update quarantined row: {e}")

@app.post("/policies/quarantine/{doc_id}/recheck")
def recheck_quarantined(doc_id: str):
    # Re-runs the checks on an edited row; if it passes it moves to the live policies collection.
    try:
        return recheck_quarantined_row(doc_id)
    except LookupError as e:
        raise HTTPException(status_code=404, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to re-check the quarantined row: {e}")

@app.delete("/policies")
def delete_all_policies():
    try:
        return clear_policies()
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to clear policies: {e}")

if __name__ == '__main__':
    uvicorn.run(
        'main:app', 
        host='127.0.0.1', 
        port=8080, 
        reload=True
    )