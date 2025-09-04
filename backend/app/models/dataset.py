"""
Dataset database models and schemas
"""

from sqlalchemy import Column, Integer, String, Text, DateTime, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

from app.utils.database import Base

class DatasetDB(Base):
    """Dataset database model"""
    __tablename__ = "datasets"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False, index=True)
    description = Column(Text)
    path = Column(String(500), nullable=False)
    total_images = Column(Integer, default=0)
    train_split = Column(Float, default=0.8)
    val_split = Column(Float, default=0.2)
    status = Column(String(20), default="created")  # created, processing, ready, error
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    projects = relationship("ProjectDB", back_populates="dataset")

class DatasetImageDB(Base):
    """Dataset image database model"""
    __tablename__ = "dataset_images"
    
    id = Column(Integer, primary_key=True, index=True)
    dataset_id = Column(Integer, nullable=False)
    filename = Column(String(255), nullable=False)
    filepath = Column(String(500), nullable=False)
    width = Column(Integer)
    height = Column(Integer)
    split_type = Column(String(10))  # train, val, test
    annotation_path = Column(String(500))
    created_at = Column(DateTime(timezone=True), server_default=func.now())

# Pydantic schemas for API
class DatasetBase(BaseModel):
    """Base dataset schema"""
    name: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    path: str = Field(..., min_length=1)
    train_split: float = Field(0.7, ge=0.1, le=0.9)
    val_split: float = Field(0.2, ge=0.1, le=0.9)
    test_split: float = Field(0.1, ge=0.0, le=0.9)

class DatasetCreate(DatasetBase):
    """Schema for creating a dataset"""
    pass

class DatasetUpdate(BaseModel):
    """Schema for updating a dataset"""
    name: Optional[str] = Field(None, min_length=1, max_length=255)
    description: Optional[str] = None
    path: Optional[str] = None
    train_split: Optional[float] = Field(None, ge=0.1, le=0.9)
    val_split: Optional[float] = Field(None, ge=0.1, le=0.9)
    test_split: Optional[float] = Field(None, ge=0.0, le=0.9)
    status: Optional[str] = None

class Dataset(DatasetBase):
    """Schema for dataset response"""
    id: int
    total_images: int
    status: str
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    class Config:
        from_attributes = True

class DatasetImageBase(BaseModel):
    """Base dataset image schema"""
    filename: str
    filepath: str
    width: Optional[int] = None
    height: Optional[int] = None
    split_type: Optional[str] = None
    annotation_path: Optional[str] = None

class DatasetImageCreate(DatasetImageBase):
    """Schema for creating a dataset image"""
    dataset_id: int

class DatasetImage(DatasetImageBase):
    """Schema for dataset image response"""
    id: int
    dataset_id: int
    created_at: datetime
    
    class Config:
        from_attributes = True

class DatasetSplitResult(BaseModel):
    """Schema for dataset split result"""
    train_count: int
    val_count: int
    test_count: int
    total_count: int
    message: str
