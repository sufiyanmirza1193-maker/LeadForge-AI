"""
LeadForge AI — Business Schemas
Pydantic validation models for business lead queries and responses.
"""

from datetime import datetime
from pydantic import BaseModel, Field


class SocialLinks(BaseModel):
    """Social media links schema."""
    linkedin: str | None = None
    instagram: str | None = None
    x: str | None = None
    facebook: str | None = None
    threads: str | None = None


class BusinessResponse(BaseModel):
    """Public business lead entity response."""
    id: str
    company_name: str
    industry: str
    category: str | None = None
    description: str | None = None
    website: str | None = None
    public_email: str | None = None
    public_phone: str | None = None
    address: str | None = None
    city: str
    state: str | None = None
    country: str
    founder_name: str | None = None
    founder_role: str | None = None
    employee_count: str | None = None
    estimated_revenue: str | None = None
    rating: float
    review_count: int
    is_verified: bool
    social_links: dict | None = None
    lead_score: int
    score_breakdown: list[str] | None = None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class BusinessSearchQuery(BaseModel):
    """Search query parameters."""
    keyword: str | None = None
    location: str | None = None
    industry: str | None = None
    min_score: int = Field(default=0, ge=0, le=100)
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PaginatedBusinessResponse(BaseModel):
    """Paginated list of businesses."""
    items: list[BusinessResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class ExportRequest(BaseModel):
    """Request payload for exporting leads."""
    business_ids: list[str] = Field(default_factory=list)
    keyword: str | None = None
    location: str | None = None
    industry: str | None = None
    min_score: int = 0
    format: str = Field(default="csv", pattern=r"^(csv|excel|sheets)$")
