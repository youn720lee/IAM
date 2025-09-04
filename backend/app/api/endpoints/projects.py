"""
Projects API Endpoints
Handles project-related operations
"""

from fastapi import APIRouter, HTTPException, Depends
from typing import List, Optional
from sqlalchemy.orm import Session

from app.utils.database import get_db
from app.models.project import Project, ProjectCreate, ProjectUpdate
from app.services.project_service import ProjectService
from app.services.config_service import ConfigService

router = APIRouter()

@router.get("/")
async def get_projects(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Get all projects from local config"""
    try:
        config_service = ConfigService()
        projects = config_service.list_projects()

        # Apply pagination
        start = skip
        end = skip + limit if limit > 0 else len(projects)

        return projects[start:end]
    except Exception as e:
        print(f"Error getting projects: {e}")
        return []

@router.post("/", response_model=Project)
async def create_project(
    project: ProjectCreate,
    db: Session = Depends(get_db)
):
    """Create a new project with local config"""
    try:
        # Create project in database
        service = ProjectService(db)
        db_project = await service.create_project(project)

        # Create local config file
        config_service = ConfigService()
        config_service.create_project_config(
            project_id=db_project.id,
            project_data=project.dict()
        )

        return db_project
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/{project_id}", response_model=Project)
async def get_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Get a specific project"""
    service = ProjectService(db)
    project = await service.get_project(project_id)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.put("/{project_id}", response_model=Project)
async def update_project(
    project_id: int,
    project_update: ProjectUpdate,
    db: Session = Depends(get_db)
):
    """Update a project"""
    print(f"[DEBUG] Updating project {project_id} with data: {project_update.dict()}")
    service = ProjectService(db)
    project = await service.update_project(project_id, project_update)
    if not project:
        raise HTTPException(status_code=404, detail="Project not found")
    return project

@router.delete("/{project_id}")
async def delete_project(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Delete a project"""
    service = ProjectService(db)
    success = await service.delete_project(project_id)
    if not success:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Project deleted successfully"}

@router.post("/{project_id}/train")
async def start_training(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Start training for a project"""
    service = ProjectService(db)
    result = await service.start_training(project_id)
    if not result:
        raise HTTPException(status_code=404, detail="Project not found")
    return {"message": "Training started", "task_id": result}

@router.get("/{project_id}/status")
async def get_training_status(
    project_id: int,
    db: Session = Depends(get_db)
):
    """Get training status for a project"""
    service = ProjectService(db)
    status = await service.get_training_status(project_id)
    if not status:
        raise HTTPException(status_code=404, detail="Project not found")
    return status
