"""
API Routes
Main router that includes all API endpoints
"""

from fastapi import APIRouter
from .endpoints import projects, datasets, models, training

# Create main API router
api_router = APIRouter()

# Include sub-routers
api_router.include_router(
    projects.router,
    prefix="/projects",
    tags=["projects"]
)

api_router.include_router(
    datasets.router,
    prefix="/datasets", 
    tags=["datasets"]
)

api_router.include_router(
    models.router,
    prefix="/models",
    tags=["models"]
)

api_router.include_router(
    training.router,
    prefix="/training",
    tags=["training"]
)
