"""
Datasets API Endpoints
Handles dataset-related operations
"""

from fastapi import APIRouter, HTTPException, Depends, UploadFile, File
from typing import List, Optional
from sqlalchemy.orm import Session

from app.utils.database import get_db
from app.models.dataset import Dataset, DatasetCreate, DatasetUpdate
from app.services.dataset_service import DatasetService
from app.services.config_service import ConfigService
from app.services.dataset_scanner import DatasetScanner

router = APIRouter()

@router.get("/")
async def get_datasets(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all datasets from local config"""
    try:
        config_service = ConfigService()
        datasets = config_service.list_datasets()

        # Apply pagination
        start = skip
        end = skip + limit if limit > 0 else len(datasets)

        return datasets[start:end]
    except Exception as e:
        print(f"Error getting datasets: {e}")
        return []

@router.post("/", response_model=Dataset)
async def create_dataset(
    dataset: DatasetCreate,
    db: Session = Depends(get_db)
):
    """Create a new dataset with local config and folder scanning"""
    try:
        # Validate and scan the dataset folder
        scanner = DatasetScanner()

        # Validate folder
        is_valid, validation_message = scanner.validate_dataset_folder(dataset.path)
        if not is_valid:
            raise HTTPException(status_code=400, detail=f"Invalid dataset folder: {validation_message}")

        # Scan folder for images and labels
        scan_results = scanner.scan_dataset_folder(dataset.path)

        # Create dataset in database
        service = DatasetService(db)
        db_dataset = await service.create_dataset(dataset)

        # Create local config file with scan results
        config_service = ConfigService()
        dataset_data = dataset.dict()
        dataset_data.update({
            'scan_results': scan_results,
            'statistics': scan_results['statistics'],
            'total_images': scan_results['total_images'],
            'total_labels': scan_results['total_labels'],
            'classes': scan_results['classes'],
            'sample_images': scan_results['sample_images']
        })

        config_service.create_dataset_config(
            dataset_id=db_dataset.id,
            dataset_data=dataset_data
        )

        return db_dataset
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{dataset_id}")
async def get_dataset(
    dataset_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific dataset with local config data"""
    try:
        # Get dataset from local config
        config_service = ConfigService()
        dataset_config = config_service.get_dataset_config(dataset_id)

        if not dataset_config:
            raise HTTPException(status_code=404, detail="Dataset not found")

        return dataset_config
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.put("/{dataset_id}", response_model=Dataset)
async def update_dataset(
    dataset_id: int,
    dataset_update: DatasetUpdate,
    db: Session = Depends(get_db)
):
    """Update a dataset"""
    service = DatasetService(db)
    dataset = await service.update_dataset(dataset_id, dataset_update)
    if not dataset:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return dataset

@router.post("/{dataset_id}/rescan")
async def rescan_dataset(
    dataset_id: int,
    db: Session = Depends(get_db)
):
    """Rescan a dataset folder for updated information"""
    try:
        # Get current dataset config
        config_service = ConfigService()
        dataset_config = config_service.get_dataset_config(dataset_id)

        if not dataset_config:
            raise HTTPException(status_code=404, detail="Dataset not found")

        # Rescan the folder
        scanner = DatasetScanner()
        folder_path = dataset_config.get('path')

        if not folder_path:
            raise HTTPException(status_code=400, detail="Dataset path not found")

        # Validate and scan
        is_valid, validation_message = scanner.validate_dataset_folder(folder_path)
        if not is_valid:
            raise HTTPException(status_code=400, detail=f"Invalid dataset folder: {validation_message}")

        scan_results = scanner.scan_dataset_folder(folder_path)

        # Update config with new scan results
        updates = {
            'scan_results': scan_results,
            'statistics': scan_results['statistics'],
            'total_images': scan_results['total_images'],
            'total_labels': scan_results['total_labels'],
            'classes': scan_results['classes'],
            'sample_images': scan_results['sample_images'],
            'last_scanned': scan_results.get('scanned_at')
        }

        config_service.update_dataset_config(dataset_id, updates)

        return {
            "message": "Dataset rescanned successfully",
            "statistics": scan_results['statistics']
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.delete("/{dataset_id}")
async def delete_dataset(
    dataset_id: int,
    db: Session = Depends(get_db)
):
    """Delete a dataset"""
    try:
        # Delete from database
        service = DatasetService(db)
        success = await service.delete_dataset(dataset_id)

        # Delete local config
        config_service = ConfigService()
        config_service.delete_dataset_config(dataset_id)

        if not success:
            raise HTTPException(status_code=404, detail="Dataset not found")

        return {"message": "Dataset deleted successfully"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{dataset_id}/upload")
async def upload_dataset_files(
    dataset_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db)
):
    """Upload files to a dataset"""
    service = DatasetService(db)
    result = await service.upload_files(dataset_id, files)
    if not result:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return {"message": "Files uploaded successfully", "count": len(files)}

@router.post("/{dataset_id}/split")
async def split_dataset(
    dataset_id: int,
    train_ratio: float = 0.8,
    val_ratio: float = 0.2,
    db: Session = Depends(get_db)
):
    """Split dataset into train/val sets"""
    service = DatasetService(db)
    result = await service.split_dataset(dataset_id, train_ratio, val_ratio)
    if not result:
        raise HTTPException(status_code=404, detail="Dataset not found")
    return result

@router.post("/{dataset_id}/save-splits")
async def save_dataset_splits(
    dataset_id: int,
    splits: dict,  # {image_index: split_type}
    db: Session = Depends(get_db)
):
    """Save individual image split assignments"""
    try:
        config_service = ConfigService()

        # Get dataset config
        dataset_config = config_service.get_dataset_config(dataset_id)

        # If config doesn't exist, create it from database
        if not dataset_config:
            service = DatasetService(db)
            db_dataset = await service.get_dataset(dataset_id)
            if not db_dataset:
                raise HTTPException(status_code=404, detail="Dataset not found")

            # Create config file for existing dataset
            dataset_data = {
                'name': db_dataset.name,
                'description': db_dataset.description or '',
                'path': db_dataset.path,
                'scan_results': db_dataset.scan_results or {},
                'total_images': db_dataset.total_images or 0,
                'total_labels': db_dataset.total_labels or 0,
                'classes': db_dataset.classes or [],
                'sample_images': db_dataset.sample_images or []
            }

            config_service.create_dataset_config(dataset_id, dataset_data)
            dataset_config = config_service.get_dataset_config(dataset_id)

        # Save splits to config and update individual image objects
        dataset_config['image_splits'] = splits

        # Update individual image objects with split information
        if 'scan_results' in dataset_config and 'images' in dataset_config['scan_results']:
            images = dataset_config['scan_results']['images']
            for index, image in enumerate(images):
                if str(index) in splits:
                    image['split'] = splits[str(index)]
                else:
                    # Default to train if not specified
                    image['split'] = 'train'

        # Calculate split statistics
        split_counts = {'train': 0, 'val': 0}
        for split_type in splits.values():
            if split_type in split_counts:
                split_counts[split_type] += 1

        total_images = len(splits)
        if total_images > 0:
            dataset_config['splits'] = {
                'train': split_counts['train'] / total_images,
                'val': split_counts['val'] / total_images
            }

        # Update config
        success = config_service.update_dataset_config(dataset_id, dataset_config)
        if not success:
            raise HTTPException(status_code=500, detail="Failed to save splits")

        return {
            "message": "Splits saved successfully",
            "split_counts": split_counts,
            "total_images": total_images
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{dataset_id}/splits")
async def get_dataset_splits(
    dataset_id: int,
    db: Session = Depends(get_db)
):
    """Get saved image split assignments"""
    try:
        print(f"[DEBUG] Getting splits for dataset_id: {dataset_id}")
        config_service = ConfigService()

        # Get dataset config
        dataset_config = config_service.get_dataset_config(dataset_id)
        print(f"[DEBUG] Dataset config found: {dataset_config is not None}")

        # If config doesn't exist, create it from database
        if not dataset_config:
            print(f"[DEBUG] Config not found, checking database for dataset_id: {dataset_id}")
            service = DatasetService(db)
            db_dataset = await service.get_dataset(dataset_id)
            print(f"[DEBUG] Database dataset found: {db_dataset is not None}")
            if not db_dataset:
                print(f"[DEBUG] Dataset {dataset_id} not found in database")
                raise HTTPException(status_code=404, detail="Dataset not found")

            # Create config file for existing dataset
            dataset_data = {
                'name': db_dataset.name,
                'description': db_dataset.description or '',
                'path': db_dataset.path,
                'scan_results': db_dataset.scan_results or {},
                'total_images': db_dataset.total_images or 0,
                'total_labels': db_dataset.total_labels or 0,
                'classes': db_dataset.classes or [],
                'sample_images': db_dataset.sample_images or []
            }

            config_service.create_dataset_config(dataset_id, dataset_data)
            dataset_config = config_service.get_dataset_config(dataset_id)

        # Return saved splits or extract from individual images
        image_splits = dataset_config.get('image_splits', {})

        # If no image_splits saved, extract from individual image objects
        if not image_splits and 'scan_results' in dataset_config and 'images' in dataset_config['scan_results']:
            images = dataset_config['scan_results']['images']
            for index, image in enumerate(images):
                if 'split' in image:
                    image_splits[str(index)] = image['split']

        return {
            "image_splits": image_splits,
            "splits": dataset_config.get('splits', {'train': 0.8, 'val': 0.2})
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
