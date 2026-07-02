"""
LeadForge AI — Project Router
API endpoints for managing projects and saved entities.
"""

from typing import List, Any
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.project.schemas import ProjectCreate, ProjectResponse, ProjectItemCreate, ProjectItemResponse
from app.project.service import ProjectService

router = APIRouter(prefix="/projects", tags=["Projects"])


@router.get("", response_model=List[ProjectResponse])
async def list_projects(db: AsyncSession = Depends(get_db)) -> Any:
    """List all projects."""
    await ProjectService.seed_sample_projects(db)
    return await ProjectService.get_projects(db)


@router.post("", response_model=ProjectResponse, status_code=status.HTTP_201_CREATED)
async def create_project(data: ProjectCreate, db: AsyncSession = Depends(get_db)) -> Any:
    """Create a new workspace project."""
    owner_id = "user-brand-123"
    project = await ProjectService.create_project(db, owner_id, data)
    return {
        "id": project.id,
        "owner_id": project.owner_id,
        "name": project.name,
        "description": project.description,
        "category": project.category,
        "status": project.status,
        "created_at": project.created_at,
        "updated_at": project.updated_at,
        "items_count": 0
    }


@router.post("/{project_id}/items", response_model=ProjectItemResponse, status_code=status.HTTP_201_CREATED)
async def add_item_to_project(
    project_id: str,
    data: ProjectItemCreate,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Save a business lead, supplier, or creator into a project."""
    return await ProjectService.add_item_to_project(db, project_id, data)
