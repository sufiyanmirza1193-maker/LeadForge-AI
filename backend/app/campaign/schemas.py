"""
LeadForge AI — Campaign Schemas
Pydantic schemas for campaign creation and invitation management.
"""

from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class CampaignCreate(BaseModel):
    title: str
    description: str
    budget: float
    timeline: str
    deliverables: str
    required_platforms: str
    target_audience: Optional[str] = None
    requirements: Optional[str] = None
    status: Optional[str] = "active"


class InvitationCreate(BaseModel):
    creator_id: str
    proposed_fee: Optional[float] = None
    message: Optional[str] = None


class InvitationRespond(BaseModel):
    status: str  # accepted, rejected


class InvitationResponse(BaseModel):
    id: str
    campaign_id: str
    creator_id: str
    brand_id: str
    status: str
    proposed_fee: Optional[float] = None
    message: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CampaignResponse(BaseModel):
    id: str
    brand_id: str
    title: str
    description: str
    budget: float
    timeline: str
    deliverables: str
    required_platforms: str
    target_audience: Optional[str] = None
    requirements: Optional[str] = None
    status: str
    created_at: datetime
    updated_at: datetime
    invitations_count: int = 0

    model_config = ConfigDict(from_attributes=True)
