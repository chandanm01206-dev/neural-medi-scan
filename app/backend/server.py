"""
NeuroScan AI — FastAPI backend for the AI Medical Diagnosis Assistant.
"""
from __future__ import annotations

import base64
import logging
import os
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, List, Optional

from dotenv import load_dotenv
from fastapi import APIRouter, FastAPI, File, HTTPException, UploadFile
from fastapi.responses import Response
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, Field
from starlette.middleware.cors import CORSMiddleware

from pdf_generator import generate_pdf
from predictor import predict
from report_templates import get_report

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / ".env")

# --- MongoDB (In-Memory Mock) ------------------------------------------------
class MockCollection:
    def __init__(self):
        self.data = []
    async def insert_one(self, doc):
        self.data.append(doc)
    def find(self, query, proj):
        return MockCursor(self.data)
    async def find_one(self, query, proj):
        for d in self.data:
            if d.get("id") == query.get("id"): return d
        return None
    async def delete_one(self, query):
        class Res: deleted_count = 0
        res = Res()
        for i, d in enumerate(self.data):
            if d.get("id") == query.get("id"):
                del self.data[i]
                res.deleted_count = 1
                break
        return res

class MockCursor:
    def __init__(self, data):
        self.data = data
    def sort(self, field, direction):
        self.data = list(self.data)
        self.data.sort(key=lambda x: x.get(field, ""), reverse=(direction==-1))
        return self
    def limit(self, limit):
        self.data = self.data[:limit]
        return self
    async def __aiter__(self):
        for d in self.data: yield d

class MockDB:
    def __init__(self):
        self.scans = MockCollection()

db = MockDB()
client = db

# --- App --------------------------------------------------------------------
app = FastAPI(title="NeuroScan AI")
api_router = APIRouter(prefix="/api")

ALLOWED_EXTENSIONS = {"jpg", "jpeg", "png", "bmp", "webp"}
MAX_BYTES = 12 * 1024 * 1024  # 12 MB


# --- Schemas ---------------------------------------------------------------
class ScanRecord(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat())
    disease: str
    confidence: float
    severity: str
    model_source: str
    report: dict
    image_b64: Optional[str] = None
    filename: Optional[str] = None


class ScanListItem(BaseModel):
    id: str
    timestamp: str
    disease: str
    confidence: float
    severity: str
    filename: Optional[str] = None
    thumbnail_b64: Optional[str] = None


class GeneratePDFRequest(BaseModel):
    report: dict
    image_b64: Optional[str] = None


# --- Routes -----------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"message": "NeuroScan AI Diagnostic Service", "version": "1.0.0"}


@api_router.get("/health")
async def health():
    return {"status": "ok", "service": "neuroscan-ai", "time": datetime.now(timezone.utc).isoformat()}


@api_router.post("/predict")
async def predict_endpoint(file: UploadFile = File(...)):
    # Validate extension
    if not file.filename:
        raise HTTPException(status_code=400, detail="No file uploaded.")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file type '.{ext}'. Allowed: {', '.join(sorted(ALLOWED_EXTENSIONS))}",
        )

    data = await file.read()
    if not data:
        raise HTTPException(status_code=400, detail="Uploaded file is empty.")
    if len(data) > MAX_BYTES:
        raise HTTPException(status_code=413, detail="Image exceeds 12 MB upload limit.")

    try:
        pred = predict(data)
    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))
    except Exception as e:  # pragma: no cover - defensive
        logging.exception("Prediction failed")
        raise HTTPException(status_code=500, detail=f"Prediction engine error: {e}")

    report = get_report(pred["disease"], pred["confidence"])
    report["class_probabilities"] = pred["class_probabilities"]

    image_b64 = base64.b64encode(data).decode("ascii")

    record = ScanRecord(
        disease=pred["disease"],
        confidence=pred["confidence"],
        severity=pred["severity"],
        model_source=pred["model_source"],
        report=report,
        image_b64=image_b64,
        filename=file.filename,
    )
    await db.scans.insert_one(record.model_dump())

    return {
        "id": record.id,
        "disease": pred["disease"],
        "confidence": pred["confidence"],
        "severity": pred["severity"],
        "model_source": pred["model_source"],
        "report": report,
        "image_b64": image_b64,
        "filename": file.filename,
        "timestamp": record.timestamp,
    }


@api_router.get("/scans", response_model=List[ScanListItem])
async def list_scans(limit: int = 12):
    cursor = db.scans.find({}, {"_id": 0}).sort("timestamp", -1).limit(limit)
    out: List[ScanListItem] = []
    async for doc in cursor:
        out.append(
            ScanListItem(
                id=doc["id"],
                timestamp=doc["timestamp"],
                disease=doc["disease"],
                confidence=doc["confidence"],
                severity=doc["severity"],
                filename=doc.get("filename"),
                thumbnail_b64=(doc.get("image_b64") or "")[:120000] if doc.get("image_b64") else None,
            )
        )
    return out


@api_router.get("/scans/{scan_id}")
async def get_scan(scan_id: str):
    doc = await db.scans.find_one({"id": scan_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Scan not found")
    return doc


@api_router.delete("/scans/{scan_id}")
async def delete_scan(scan_id: str):
    res = await db.scans.delete_one({"id": scan_id})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Scan not found")
    return {"deleted": True, "id": scan_id}


@api_router.post("/generate_pdf")
async def generate_pdf_endpoint(payload: GeneratePDFRequest):
    if not payload.report:
        raise HTTPException(status_code=400, detail="Report payload is required.")
    image_bytes: Optional[bytes] = None
    if payload.image_b64:
        try:
            image_bytes = base64.b64decode(payload.image_b64)
        except Exception:
            image_bytes = None
    try:
        pdf_bytes = generate_pdf(payload.report, image_bytes)
    except Exception as e:  # pragma: no cover - defensive
        logging.exception("PDF generation failed")
        raise HTTPException(status_code=500, detail=f"PDF generation failed: {e}")

    disease = (payload.report.get("disease_name") or "diagnosis").replace(" ", "_").lower()
    fname = f"neuroscan_{disease}_{datetime.now(timezone.utc).strftime('%Y%m%d_%H%M%S')}.pdf"
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{fname}"'},
    )


# --- Mount & middleware -----------------------------------------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"],
    allow_headers=["*"],
)

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)