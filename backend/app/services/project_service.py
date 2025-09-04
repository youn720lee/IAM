"""
Project service layer
Business logic for project operations
"""

from sqlalchemy.orm import Session
from typing import List, Optional
import asyncio
from datetime import datetime

from app.models.project import ProjectDB, ProjectCreate, ProjectUpdate, TrainingLogDB
from app.services.yolo_service import YOLOService

class ProjectService:
    """Service class for project operations"""
    
    def __init__(self, db: Session):
        self.db = db
        self.yolo_service = YOLOService()
    
    async def get_projects(self, skip: int = 0, limit: int = 100) -> List[ProjectDB]:
        """Get all projects with pagination"""
        return self.db.query(ProjectDB).offset(skip).limit(limit).all()
    
    async def get_project(self, project_id: int) -> Optional[ProjectDB]:
        """Get a specific project by ID"""
        return self.db.query(ProjectDB).filter(ProjectDB.id == project_id).first()
    
    async def create_project(self, project: ProjectCreate) -> ProjectDB:
        """Create a new project"""
        db_project = ProjectDB(
            name=project.name,
            description=project.description,
            model_type=project.model_type,
            dataset_id=project.dataset_id,
            epochs=project.epochs,
            batch_size=project.batch_size,
            image_size=project.image_size,
            config=project.config or {},
            status="created"
        )
        self.db.add(db_project)
        self.db.commit()
        self.db.refresh(db_project)
        return db_project
    
    async def update_project(self, project_id: int, project_update: ProjectUpdate) -> Optional[ProjectDB]:
        """Update a project"""
        db_project = await self.get_project(project_id)
        if not db_project:
            return None
        
        update_data = project_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_project, field, value)
        
        db_project.updated_at = datetime.utcnow()
        self.db.commit()
        self.db.refresh(db_project)
        return db_project
    
    async def delete_project(self, project_id: int) -> bool:
        """Delete a project"""
        db_project = await self.get_project(project_id)
        if not db_project:
            return False
        
        # Delete associated training logs
        self.db.query(TrainingLogDB).filter(TrainingLogDB.project_id == project_id).delete()
        
        # Delete project
        self.db.delete(db_project)
        self.db.commit()
        return True
    
    async def start_training(self, project_id: int) -> Optional[str]:
        """Start training for a project"""
        db_project = await self.get_project(project_id)
        if not db_project:
            return None
        
        # Update project status
        db_project.status = "training"
        db_project.updated_at = datetime.utcnow()
        self.db.commit()
        
        # Start training in background
        task_id = f"training_{project_id}_{datetime.utcnow().timestamp()}"
        asyncio.create_task(self._run_training(project_id, task_id))
        
        return task_id
    
    async def get_training_status(self, project_id: int) -> Optional[dict]:
        """Get training status for a project"""
        db_project = await self.get_project(project_id)
        if not db_project:
            return None
        
        # Get latest training logs
        latest_logs = (
            self.db.query(TrainingLogDB)
            .filter(TrainingLogDB.project_id == project_id)
            .order_by(TrainingLogDB.timestamp.desc())
            .limit(10)
            .all()
        )
        
        return {
            "project_id": project_id,
            "status": db_project.status,
            "latest_logs": [
                {
                    "epoch": log.epoch,
                    "loss": log.loss,
                    "accuracy": log.accuracy,
                    "timestamp": log.timestamp
                }
                for log in latest_logs
            ]
        }
    
    async def _run_training(self, project_id: int, task_id: str):
        """Run training in background"""
        try:
            db_project = await self.get_project(project_id)
            if not db_project:
                return
            
            # Run YOLO training
            await self.yolo_service.train_model(
                project_id=project_id,
                model_type=db_project.model_type,
                dataset_id=db_project.dataset_id,
                config=db_project.config,
                callback=self._training_callback
            )
            
            # Update project status
            db_project.status = "completed"
            db_project.updated_at = datetime.utcnow()
            self.db.commit()
            
        except Exception as e:
            # Update project status to failed
            db_project = await self.get_project(project_id)
            if db_project:
                db_project.status = "failed"
                db_project.updated_at = datetime.utcnow()
                self.db.commit()
            
            print(f"Training failed for project {project_id}: {str(e)}")
    
    def _training_callback(self, project_id: int, epoch: int, metrics: dict):
        """Callback function for training progress"""
        training_log = TrainingLogDB(
            project_id=project_id,
            epoch=epoch,
            loss=metrics.get("loss"),
            accuracy=metrics.get("accuracy"),
            precision=metrics.get("precision"),
            recall=metrics.get("recall"),
            f1_score=metrics.get("f1_score")
        )
        self.db.add(training_log)
        self.db.commit()
