"""
Models API Endpoints
Handles model-related operations
"""

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from typing import List, Optional, Dict, Any
from sqlalchemy.orm import Session

from app.utils.database import get_db
from app.services.model_service import ModelService

router = APIRouter()

@router.get("/available")
async def get_available_models():
    """Get list of available YOLO models"""
    service = ModelService()
    return await service.get_available_models()

@router.post("/predict")
async def predict(
    file: UploadFile = File(...),
    model_name: str = "yolov8n",
    confidence: float = 0.5
):
    """Run prediction on uploaded image"""
    service = ModelService()
    result = await service.predict(file, model_name, confidence)
    return result

@router.get("/metrics/{project_id}")
async def get_model_metrics(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Get model performance metrics"""
    service = ModelService()
    metrics = await service.get_metrics(project_id)
    if not metrics:
        raise HTTPException(status_code=404, detail="Metrics not found")
    return metrics

@router.post("/export/{project_id}")
async def export_model(
    project_id: int,
    format: str = "onnx",
    db: Session = Depends(get_db)
):
    """Export trained model to specified format"""
    service = ModelService()
    result = await service.export_model(project_id, format)
    if not result:
        raise HTTPException(status_code=404, detail="Model not found")
    return result

@router.get("/checkpoints/{project_id}")
async def get_checkpoints(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Get available checkpoints for a project"""
    service = ModelService()
    checkpoints = await service.get_checkpoints(project_id)
    return checkpoints
