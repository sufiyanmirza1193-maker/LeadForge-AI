"""
LeadForge AI — Search Router
REST API endpoints for real-time search job initiation, status polling, and history management.
"""

from fastapi import APIRouter, Depends, Query, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.auth.models import User
from app.search.schemas import (
    SearchJobCreate,
    SearchJobResponse,
    PaginatedSearchHistoryResponse,
)
from app.search import service

router = APIRouter(prefix="/search", tags=["Search Pipeline"])


@router.post("", response_model=SearchJobResponse, status_code=status.HTTP_201_CREATED)
async def create_search(
    req: SearchJobCreate,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Initiate a real discovery search job stored in PostgreSQL."""
    job = await service.create_search_job(req, current_user.id, db)
    return SearchJobResponse.model_validate(job)


@router.get("/history", response_model=PaginatedSearchHistoryResponse)
async def get_history(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get paginated search history of discovery jobs."""
    return await service.get_paginated_search_history(current_user.id, page, page_size, db)


@router.get("/{job_id}", response_model=SearchJobResponse)
async def get_search_status(
    job_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Poll live progress and discovered websites for a search job."""
    job = await service.get_search_job_by_id(job_id, db)
    return SearchJobResponse.model_validate(job)


@router.delete("/{job_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_search(
    job_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete a search job from history."""
    await service.delete_search_job_by_id(job_id, current_user.id, db)
