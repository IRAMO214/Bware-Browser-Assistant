from fastapi import APIRouter
from app.services.risk_engine import run_audit

router = APIRouter()

@router.post("/audit")
def audit(data: dict):
    return run_audit(data)