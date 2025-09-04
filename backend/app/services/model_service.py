"""
Model service layer
Business logic for model operations
"""

from typing import List, Dict, Any, Optional
from fastapi import UploadFile
import os
from pathlib import Path
import json

class ModelService:
    """Service class for model operations"""
    
    def __init__(self):
        self.models_path = Path("./models")
        self.checkpoints_path = Path("./checkpoints")
        self.models_path.mkdir(exist_ok=True)
        self.checkpoints_path.mkdir(exist_ok=True)
    
    async def get_available_models(self) -> List[Dict[str, Any]]:
        """Get list of available YOLO models"""
        models = [
            {
                "name": "yolov8n",
                "description": "YOLOv8 Nano - Fastest, lowest accuracy",
                "size": "6.2MB",
                "mAP": "37.3"
            },
            {
                "name": "yolov8s", 
                "description": "YOLOv8 Small - Fast, good accuracy",
                "size": "21.5MB",
                "mAP": "44.9"
            },
            {
                "name": "yolov8m",
                "description": "YOLOv8 Medium - Balanced speed and accuracy",
                "size": "49.7MB", 
                "mAP": "50.2"
            },
            {
                "name": "yolov8l",
                "description": "YOLOv8 Large - Slower, higher accuracy",
                "size": "83.7MB",
                "mAP": "52.9"
            },
            {
                "name": "yolov8x",
                "description": "YOLOv8 Extra Large - Slowest, highest accuracy",
                "size": "136.7MB",
                "mAP": "53.9"
            },
            {
                "name": "yolo_world_s",
                "description": "YOLO World Small - Open vocabulary detection",
                "size": "93.4MB",
                "mAP": "43.5"
            },
            {
                "name": "yolo_world_m",
                "description": "YOLO World Medium - Open vocabulary detection",
                "size": "178.8MB",
                "mAP": "46.0"
            },
            {
                "name": "yolo_world_l",
                "description": "YOLO World Large - Open vocabulary detection", 
                "size": "237.4MB",
                "mAP": "47.8"
            }
        ]
        return models
    
    async def predict(self, file: UploadFile, model_name: str, confidence: float) -> Dict[str, Any]:
        """Run prediction on uploaded image"""
        try:
            # Save uploaded file temporarily
            temp_path = Path(f"./temp_{file.filename}")
            with open(temp_path, "wb") as buffer:
                content = await file.read()
                buffer.write(content)
            
            # TODO: Implement actual YOLO prediction
            # This is a placeholder response
            result = {
                "model_used": model_name,
                "confidence_threshold": confidence,
                "detections": [
                    {
                        "class": "person",
                        "confidence": 0.85,
                        "bbox": [100, 100, 200, 300]
                    },
                    {
                        "class": "car", 
                        "confidence": 0.92,
                        "bbox": [300, 150, 500, 350]
                    }
                ],
                "processing_time": "0.15s",
                "image_size": [640, 480]
            }
            
            # Clean up temp file
            if temp_path.exists():
                temp_path.unlink()
            
            return result
            
        except Exception as e:
            return {
                "error": str(e),
                "message": "Prediction failed"
            }
    
    async def get_metrics(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get model performance metrics"""
        metrics_file = self.checkpoints_path / f"project_{project_id}" / "metrics.json"
        
        if not metrics_file.exists():
            return None
        
        try:
            with open(metrics_file, 'r') as f:
                metrics = json.load(f)
            return metrics
        except:
            return None
    
    async def export_model(self, project_id: int, format: str) -> Optional[Dict[str, Any]]:
        """Export trained model to specified format"""
        checkpoint_dir = self.checkpoints_path / f"project_{project_id}"
        
        if not checkpoint_dir.exists():
            return None
        
        # TODO: Implement actual model export
        # This is a placeholder response
        export_path = checkpoint_dir / f"model.{format}"
        
        return {
            "project_id": project_id,
            "format": format,
            "export_path": str(export_path),
            "file_size": "25.6MB",
            "message": f"Model exported to {format} format successfully"
        }
    
    async def get_checkpoints(self, project_id: int) -> List[Dict[str, Any]]:
        """Get available checkpoints for a project"""
        checkpoint_dir = self.checkpoints_path / f"project_{project_id}"
        
        if not checkpoint_dir.exists():
            return []
        
        checkpoints = []
        for checkpoint_file in checkpoint_dir.glob("*.pt"):
            stat = checkpoint_file.stat()
            checkpoints.append({
                "filename": checkpoint_file.name,
                "path": str(checkpoint_file),
                "size": f"{stat.st_size / (1024*1024):.1f}MB",
                "created": stat.st_ctime,
                "is_best": "best" in checkpoint_file.name.lower()
            })
        
        return sorted(checkpoints, key=lambda x: x["created"], reverse=True)
