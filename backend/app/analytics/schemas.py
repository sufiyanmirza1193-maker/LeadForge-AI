"""
LeadForge AI — Analytics Schemas
Pydantic schemas for executive growth metrics, pipeline charts, and AI market intelligence briefings.
"""

from pydantic import BaseModel


class KPISummaryResponse(BaseModel):
    """Executive summary metrics."""
    total_pipeline_value: str
    pipeline_value_change: str  # e.g. "+18.4% vs last month"
    verified_leads_harvested: int
    leads_change: str
    active_rfq_negotiations: int
    rfq_change: str
    creator_campaign_roi: str
    roi_change: str


class MonthlyChartPoint(BaseModel):
    """Monthly progression data point."""
    month: str
    leads_generated: int
    rfq_quotes: int
    deal_volume: int  # in USD thousands


class ModuleBreakdownItem(BaseModel):
    """Activity share by platform module."""
    module: str
    activity_percentage: int
    active_items: int
    color: str


class FunnelStageItem(BaseModel):
    """Conversion funnel stage."""
    stage: str
    count: int
    conversion_rate: str


class PipelineChartsResponse(BaseModel):
    """Combined chart datasets."""
    monthly_progression: list[MonthlyChartPoint]
    module_breakdown: list[ModuleBreakdownItem]
    conversion_funnel: list[FunnelStageItem]


class AIMarketInsightItem(BaseModel):
    """Single AI market intelligence briefing card."""
    id: str
    category: str  # Supplier Wholesale Index, Creator Niche Velocity, Lead Hotspots
    title: str
    summary: str
    impact_level: str  # High, Medium, Positive
    timestamp: str
