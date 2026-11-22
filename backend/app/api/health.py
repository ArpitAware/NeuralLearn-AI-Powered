from datetime import datetime, timezone
from fastapi import APIRouter
from fastapi.responses import PlainTextResponse

router = APIRouter(tags=["Health"])

@router.get("/", response_class=PlainTextResponse)
async def root():
    return "NeuralLearn Backend Running 🚀"

@router.get("/api/health")
async def health_check():
    return {
        "status": "ok",
        "time": datetime.now(timezone.utc).isoformat(),
        "service": "NeuralLearn Python API",
        "version": "2.0.0"
    }
