"""
LeadForge AI — Business Router
API endpoints for Business Finder discovery, scoring, and lead exporting.
"""

from fastapi import APIRouter, Depends, Query, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.auth.models import User
from app.business.schemas import (
    BusinessResponse,
    BusinessSearchQuery,
    PaginatedBusinessResponse,
    ExportRequest,
)
from app.business import service

router = APIRouter(prefix="/businesses", tags=["Business Finder"])


@router.get("/search", response_model=PaginatedBusinessResponse)
async def search_leads(
    keyword: str | None = Query(None, description="Search keyword e.g. Marketing Agency"),
    location: str | None = Query(None, description="City, state or address"),
    industry: str | None = Query(None, description="Filter by industry category"),
    min_score: int = Query(0, ge=0, le=100, description="Minimum AI lead score"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search and filter discovered B2B business leads with AI lead scoring."""
    q = BusinessSearchQuery(
        keyword=keyword,
        location=location,
        industry=industry,
        min_score=min_score,
        page=page,
        page_size=page_size,
    )
    return await service.search_businesses(q, db)


@router.get("/{business_id}", response_model=BusinessResponse)
async def get_lead_details(
    business_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get comprehensive lead profile and AI scoring breakdown."""
    return await service.get_business_by_id(business_id, db)


@router.post("/export")
async def export_leads(
    req: ExportRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Export selected or filtered business leads to downloadable CSV format."""
    csv_data = await service.export_businesses_data(req, db)
    filename = f"leadforge_leads_export_{req.format}.csv"
    return Response(
        content=csv_data,
        media_type="text/csv",
        headers={"Content-Disposition": f"attachment; filename={filename}"},
    )
