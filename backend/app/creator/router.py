"""
LeadForge AI — Creator Router
API endpoints for influencer directory discovery and brand campaign collaboration pitches.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.auth.models import User
from app.creator.schemas import (
    CreatorResponse,
    CreatorSearchQuery,
    PaginatedCreatorResponse,
    CollaborationCreateRequest,
    CollaborationResponse,
)
from app.creator import service

router = APIRouter(prefix="/creators", tags=["Creator Hub"])


@router.get("/search", response_model=PaginatedCreatorResponse)
async def search_creators_endpoint(
    keyword: str | None = Query(None, description="Search handle, name, or keywords"),
    platform: str | None = Query(None, description="YouTube, LinkedIn, Instagram, TikTok"),
    niche: str | None = Query(None, description="SaaS & AI, Tech & Gadgets, B2B Marketing"),
    min_followers: int | None = Query(None, ge=0),
    min_engagement: float | None = Query(None, ge=0.0),
    verified_only: bool = Query(False),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search and filter vetted influencers and B2B creators."""
    q = CreatorSearchQuery(
        keyword=keyword,
        platform=platform,
        niche=niche,
        min_followers=min_followers,
        min_engagement=min_engagement,
        verified_only=verified_only,
        page=page,
        page_size=page_size,
    )
    return await service.search_creators(q, db)


@router.get("/{creator_id}", response_model=CreatorResponse)
async def get_creator_endpoint(
    creator_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get creator profile, audience demographics, and rate card."""
    return await service.get_creator_by_id(creator_id, db)


@router.post("/collaborate", response_model=CollaborationResponse, status_code=201)
async def submit_collaboration_request_endpoint(
    req: CollaborationCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit a brand campaign pitch or collaboration request to a creator."""
    return await service.create_collaboration_request(req, current_user.id, db)
