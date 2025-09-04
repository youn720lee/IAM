"""
Project database models and schemas
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, Float, ForeignKey, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from datetime import datetime

from app.utils.database import Base

class ProjectDB(Base):
    """Project database model"""
    __tablename__ = "projects"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text)
    model_type = Column(String(50), default="vfm-v1")
    dataset_id = Column(Integer, ForeignKey("datasets.id"))
    epochs = Column(Integer, default=100)
    batch_size = Column(Integer, default=16)
    image_size = Column(Integer, default=640)
    config = Column(JSON)
    status = Column(String(20), default="created")  # created, training, completed, failed
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    dataset = relationship("DatasetDB", back_populates="projects")
    training_logs = relationship("TrainingLogDB", back_populates="project")

class TrainingLogDB(Base):
    """Training log database model"""
    __tablename__ = "training_logs"
    
    id = Column(Integer, primary_key=True, index=True)
    project_id = Column(Integer, ForeignKey("projects.id"))
    epoch = Column(Integer)
    loss = Column(Float)
    accuracy = Column(Float)
    precision = Column(Float)
    recall = Column(Float)
    f1_score = Column(Float)
    timestamp = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    project = relationship("ProjectDB", back_populates="training_logs")

# Pydantic schemas for API
class ProjectBase(BaseModel):
    """Base project schema"""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    model_type: str = "vfm-v1"
    dataset_id: Optional[int] = None
    epochs: int = 100
    batch_size: int = 16
    image_size: int = 640
    config: Optional[Dict[str, Any]] = None

class ProjectCreate(ProjectBase):
    """Schema for creating a project"""
    pass

class ProjectUpdate(BaseModel):
    """Schema for updating a project"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    model_type: Optional[str] = None
    dataset_id: Optional[int] = None
    epochs: Optional[int] = None
    batch_size: Optional[int] = None
    image_size: Optional[int] = None
    config: Optional[Dict[str, Any]] = None
    status: Optional[str] = None

class Project(ProjectBase):
    """Schema for project response"""
    id: int
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class TrainingLogBase(BaseModel):
    """Base training log schema"""
    epoch: int
    loss: Optional[float] = None
    accuracy: Optional[float] = None
    precision: Optional[float] = None
    recall: Optional[float] = None
    f1_score: Optional[float] = None

class TrainingLogCreate(TrainingLogBase):
    """Schema for creating a training log"""
    project_id: int

class TrainingLog(TrainingLogBase):
    """Schema for training log response"""
    id: int
    project_id: int
    timestamp: datetime
    
    class Config:
        from_attributes = True
