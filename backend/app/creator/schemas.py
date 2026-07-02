"""
LeadForge AI — Creator Schemas
Pydantic validation schemas for creator search, profiles, and collaboration offers.
"""

from datetime import datetime
from pydantic import BaseModel, Field


class CreatorResponse(BaseModel):
    """Creator entity response."""
    id: str
    display_name: str
    handle: str
    platform: str
    follower_count: int
    engagement_rate: float
    niche: str
    categories: list[str] | None = None
    bio: str | None = None
    location: str | None = None
    email: str
    profile_url: str | None = None
    audience_demographics: dict | None = None
    rate_card: list[dict] | None = None
    rating: float
    completed_campaigns: int
    is_verified: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class CreatorSearchQuery(BaseModel):
    """Creator search query parameters."""
    keyword: str | None = None
    platform: str | None = None
    niche: str | None = None
    min_followers: int | None = None
    min_engagement: float | None = None
    verified_only: bool = False
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PaginatedCreatorResponse(BaseModel):
    """Paginated creator list."""
    items: list[CreatorResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class CollaborationCreateRequest(BaseModel):
    """Payload for pitching a campaign to a creator."""
    creator_id: str
    campaign_title: str = Field(..., min_length=3)
    deliverable_type: str = Field(..., min_length=2)
    proposed_budget: str | None = None
    deadline: str | None = None
    pitch_message: str | None = None


class CollaborationResponse(BaseModel):
    """Collaboration request response."""
    id: str
    creator_id: str
    user_id: str
    campaign_title: str
    deliverable_type: str
    proposed_budget: str | None = None
    deadline: str | None = None
    pitch_message: str | None = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
