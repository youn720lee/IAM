"""
Training Service
Handles model training operations and monitoring
"""

import asyncio
import time
import random
from pathlib import Path
from typing import Optional, Dict, Any
from sqlalchemy.orm import Session
from datetime import datetime

from app.models.project import ProjectDB, TrainingLogDB
from app.models.dataset import DatasetDB
from ai_interface import MockAITraining, TrainingConfig, TrainingMetrics

class TrainingService:
    """Service for handling model training operations"""

    def __init__(self, db: Session):
        self.db = db
        self.training_processes = {}  # Store active training processes
        self.ai_trainers = {}  # Store AI training instances per project
    
    async def start_training(self, project_id: int) -> bool:
        """Start training for a project"""
        try:
            # Get project and dataset
            project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
            if not project:
                return False

            # Initialize AI trainer
            ai_trainer = MockAITraining()  # AI 개발자가 RealAITraining으로 교체
            self.ai_trainers[project_id] = ai_trainer

            # Create training config
            config = TrainingConfig(
                project_id=project_id,
                dataset_id=project.dataset_id,
                model_type=project.model_type or "yolov8n",
                epochs=project.epochs or 160,
                batch_size=project.batch_size or 16,
                image_size=project.image_size or 640,
                learning_rate=0.01,
                device="auto"
            )

            # Initialize and start training
            await ai_trainer.initialize_model(config)

            # Prepare dataset (AI 개발자가 실제 데이터셋 경로 구현)
            dataset_path = f"datasets/dataset_{project.dataset_id}"
            splits = {"train": 0.8, "val": 0.2}
            await ai_trainer.prepare_dataset(dataset_path, splits)

            # Start training
            success = await ai_trainer.start_training()

            if success:
                # Update project status
                project.status = "training"
                self.db.commit()

                # Store training process
                self.training_processes[project_id] = {
                    "status": "training",
                    "start_time": datetime.now(),
                    "ai_trainer": ai_trainer
                }

            return success
            
            dataset = self.db.query(DatasetDB).filter(DatasetDB.id == project.dataset_id).first()
            if not dataset:
                return False
            
            # Update project status
            project.status = "training"
            self.db.commit()
            
            # Start training simulation (replace with actual YOLO training)
            await self._simulate_training(project_id)
            
            return True
            
        except Exception as e:
            # Update project status to failed
            project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
            if project:
                project.status = "failed"
                self.db.commit()
            return False
    
    async def stop_training(self, project_id: int) -> bool:
        """Stop training for a project"""
        try:
            # Remove from active processes
            if project_id in self.training_processes:
                self.training_processes[project_id] = False
            
            # Update project status
            project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
            if project:
                project.status = "stopped"
                self.db.commit()
            
            return True
            
        except Exception as e:
            return False
    
    async def _simulate_training(self, project_id: int):
        """Simulate training process with realistic metrics"""
        self.training_processes[project_id] = True
        
        # Training parameters
        total_epochs = 100
        base_loss = 5.0
        base_accuracy = 0.3
        
        for epoch in range(1, total_epochs + 1):
            # Check if training should stop
            if not self.training_processes.get(project_id, False):
                break
            
            # Simulate training metrics with realistic progression
            loss = base_loss * (0.95 ** epoch) + random.uniform(-0.1, 0.1)
            accuracy = min(0.95, base_accuracy + (epoch / total_epochs) * 0.6 + random.uniform(-0.02, 0.02))
            precision = min(0.95, accuracy + random.uniform(-0.05, 0.05))
            recall = min(0.95, accuracy + random.uniform(-0.05, 0.05))
            f1_score = 2 * (precision * recall) / (precision + recall) if (precision + recall) > 0 else 0
            
            # Create training log
            training_log = TrainingLogDB(
                project_id=project_id,
                epoch=epoch,
                loss=round(loss, 4),
                accuracy=round(accuracy * 100, 2),  # Convert to percentage
                precision=round(precision * 100, 2),
                recall=round(recall * 100, 2),
                f1_score=round(f1_score * 100, 2)
            )
            
            self.db.add(training_log)
            self.db.commit()
            
            # Simulate training time per epoch
            await asyncio.sleep(2)  # 2 seconds per epoch for demo
        
        # Update project status to completed
        project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
        if project and self.training_processes.get(project_id, False):
            project.status = "completed"
            self.db.commit()
        
        # Clean up
        if project_id in self.training_processes:
            del self.training_processes[project_id]
    
    def get_training_status(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get current training status"""
        project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
        if not project:
            return None
        
        # Get latest training log
        latest_log = self.db.query(TrainingLogDB)\
            .filter(TrainingLogDB.project_id == project_id)\
            .order_by(TrainingLogDB.timestamp.desc())\
            .first()
        
        return {
            "project_id": project_id,
            "status": project.status,
            "is_training": project_id in self.training_processes,
            "current_epoch": latest_log.epoch if latest_log else 0,
            "latest_metrics": {
                "loss": latest_log.loss if latest_log else None,
                "accuracy": latest_log.accuracy if latest_log else None,
                "precision": latest_log.precision if latest_log else None,
                "recall": latest_log.recall if latest_log else None,
                "f1_score": latest_log.f1_score if latest_log else None
            } if latest_log else None
        }
    
    def is_training(self, project_id: int) -> bool:
        """Check if a project is currently training"""
        return project_id in self.training_processes
    
    async def pause_training(self, project_id: int) -> bool:
        """Pause training for a project"""
        try:
            if project_id in self.training_processes:
                # TODO: Implement actual pause logic
                project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
                if project:
                    project.status = "paused"
                    self.db.commit()
                return True
            return False
        except Exception as e:
            return False
    
    async def resume_training(self, project_id: int) -> bool:
        """Resume training for a project"""
        try:
            project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
            if project and project.status == "paused":
                project.status = "training"
                self.db.commit()
                # TODO: Implement actual resume logic
                return True
            return False
        except Exception as e:
            return False
    
    def get_training_progress(self, project_id: int) -> Optional[Dict[str, Any]]:
        """Get training progress information"""
        project = self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
        if not project:
            return None
        
        # Get training logs count
        total_logs = self.db.query(TrainingLogDB)\
            .filter(TrainingLogDB.project_id == project_id)\
            .count()
        
        # Get latest log
        latest_log = self.db.query(TrainingLogDB)\
            .filter(TrainingLogDB.project_id == project_id)\
            .order_by(TrainingLogDB.timestamp.desc())\
            .first()
        
        current_epoch = latest_log.epoch if latest_log else 0
        total_epochs = 100  # TODO: Get from project config
        
        return {
            "project_id": project_id,
            "current_epoch": current_epoch,
            "total_epochs": total_epochs,
            "progress_percentage": min((current_epoch / total_epochs) * 100, 100),
            "total_logs": total_logs,
            "status": project.status,
            "estimated_time_remaining": self._estimate_time_remaining(project_id, current_epoch, total_epochs)
        }
    
    def _estimate_time_remaining(self, project_id: int, current_epoch: int, total_epochs: int) -> Optional[int]:
        """Estimate remaining training time in seconds"""
        if current_epoch <= 1:
            return None
        
        # Get first and latest logs to calculate average time per epoch
        logs = self.db.query(TrainingLogDB)\
            .filter(TrainingLogDB.project_id == project_id)\
            .order_by(TrainingLogDB.timestamp.asc())\
            .limit(2)\
            .all()
        
        if len(logs) < 2:
            return None
        
        # Calculate average time per epoch
        time_diff = (logs[-1].timestamp - logs[0].timestamp).total_seconds()
        epochs_diff = logs[-1].epoch - logs[0].epoch
        
        if epochs_diff <= 0:
            return None
        
        avg_time_per_epoch = time_diff / epochs_diff
        remaining_epochs = total_epochs - current_epoch
        
        return int(remaining_epochs * avg_time_per_epoch)
