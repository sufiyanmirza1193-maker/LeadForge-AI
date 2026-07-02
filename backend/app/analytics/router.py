"""
LeadForge AI — Analytics Router
API endpoints for executive growth KPIs, visual pipeline progression datasets, and AI market briefings.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.auth.models import User
from app.analytics.schemas import KPISummaryResponse, PipelineChartsResponse, AIMarketInsightItem
from app.analytics import service

router = APIRouter(prefix="/analytics", tags=["Executive Analytics"])


@router.get("/summary", response_model=KPISummaryResponse)
async def get_summary_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve top-level executive growth KPIs and financial pipeline valuations."""
    return await service.get_kpi_summary(db)


@router.get("/pipeline-charts", response_model=PipelineChartsResponse)
async def get_charts_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve monthly growth progressions, module activity share, and conversion funnel data."""
    return await service.get_pipeline_charts(db)


@router.get("/ai-market-insights", response_model=list[AIMarketInsightItem])
async def get_insights_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve live AI market intelligence briefings across wholesale and creator industries."""
    return await service.get_ai_market_insights(db)
