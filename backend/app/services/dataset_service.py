"""
Dataset service layer
Business logic for dataset operations
"""

from sqlalchemy.orm import Session
from typing import List, Optional
from fastapi import UploadFile
import os
import shutil
from pathlib import Path
import random
from PIL import Image

from app.models.dataset import DatasetDB, DatasetCreate, DatasetUpdate, DatasetImageDB, DatasetSplitResult

class DatasetService:
    """Service class for dataset operations"""
    
    def __init__(self, db: Session):
        self.db = db
        self.base_path = Path("./datasets")
        self.base_path.mkdir(exist_ok=True)
    
    async def get_datasets(self, skip: int = 0, limit: int = 100) -> List[DatasetDB]:
        """Get all datasets with pagination"""
        return self.db.query(DatasetDB).offset(skip).limit(limit).all()
    
    async def get_dataset(self, dataset_id: int) -> Optional[DatasetDB]:
        """Get a specific dataset by ID"""
        return self.db.query(DatasetDB).filter(DatasetDB.id == dataset_id).first()
    
    async def create_dataset(self, dataset: DatasetCreate) -> DatasetDB:
        """Create a new dataset"""
        # Create dataset directory
        dataset_path = self.base_path / f"dataset_{dataset.name.replace(' ', '_')}"
        dataset_path.mkdir(exist_ok=True)
        
        db_dataset = DatasetDB(
            name=dataset.name,
            description=dataset.description,
            path=str(dataset_path),
            train_split=dataset.train_split,
            val_split=dataset.val_split,
            test_split=dataset.test_split,
            status="created"
        )
        self.db.add(db_dataset)
        self.db.commit()
        self.db.refresh(db_dataset)
        return db_dataset
    
    async def update_dataset(self, dataset_id: int, dataset_update: DatasetUpdate) -> Optional[DatasetDB]:
        """Update a dataset"""
        db_dataset = await self.get_dataset(dataset_id)
        if not db_dataset:
            return None
        
        update_data = dataset_update.dict(exclude_unset=True)
        for field, value in update_data.items():
            setattr(db_dataset, field, value)
        
        self.db.commit()
        self.db.refresh(db_dataset)
        return db_dataset
    
    async def delete_dataset(self, dataset_id: int) -> bool:
        """Delete a dataset"""
        db_dataset = await self.get_dataset(dataset_id)
        if not db_dataset:
            return False
        
        # Delete dataset directory
        dataset_path = Path(db_dataset.path)
        if dataset_path.exists():
            shutil.rmtree(dataset_path)
        
        # Delete associated images
        self.db.query(DatasetImageDB).filter(DatasetImageDB.dataset_id == dataset_id).delete()
        
        # Delete dataset
        self.db.delete(db_dataset)
        self.db.commit()
        return True
    
    async def upload_files(self, dataset_id: int, files: List[UploadFile]) -> bool:
        """Upload files to a dataset"""
        db_dataset = await self.get_dataset(dataset_id)
        if not db_dataset:
            return False
        
        dataset_path = Path(db_dataset.path)
        images_path = dataset_path / "images"
        images_path.mkdir(exist_ok=True)
        
        uploaded_count = 0
        
        for file in files:
            if self._is_valid_image(file.filename):
                # Save file
                file_path = images_path / file.filename
                with open(file_path, "wb") as buffer:
                    shutil.copyfileobj(file.file, buffer)
                
                # Get image dimensions
                try:
                    with Image.open(file_path) as img:
                        width, height = img.size
                except:
                    width, height = None, None
                
                # Save to database
                db_image = DatasetImageDB(
                    dataset_id=dataset_id,
                    filename=file.filename,
                    filepath=str(file_path),
                    width=width,
                    height=height
                )
                self.db.add(db_image)
                uploaded_count += 1
        
        # Update dataset total images
        db_dataset.total_images = uploaded_count
        db_dataset.status = "ready" if uploaded_count > 0 else "created"
        
        self.db.commit()
        return True
    
    async def split_dataset(self, dataset_id: int, train_ratio: float, val_ratio: float) -> Optional[DatasetSplitResult]:
        """Split dataset into train/val sets"""
        db_dataset = await self.get_dataset(dataset_id)
        if not db_dataset:
            return None

        # Get all images
        images = self.db.query(DatasetImageDB).filter(DatasetImageDB.dataset_id == dataset_id).all()
        if not images:
            return None

        # Shuffle images
        random.shuffle(images)

        total_count = len(images)
        train_count = int(total_count * train_ratio)
        val_count = total_count - train_count

        # Assign split types
        for i, image in enumerate(images):
            if i < train_count:
                image.split_type = "train"
            else:
                image.split_type = "val"

        # Update dataset splits
        db_dataset.train_split = train_ratio
        db_dataset.val_split = val_ratio

        self.db.commit()

        return DatasetSplitResult(
            train_count=train_count,
            val_count=val_count,
            test_count=0,  # No test split
            total_count=total_count,
            message="Dataset split successfully"
        )
    
    def _is_valid_image(self, filename: str) -> bool:
        """Check if file is a valid image"""
        valid_extensions = {'.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.tif'}
        return Path(filename).suffix.lower() in valid_extensions
