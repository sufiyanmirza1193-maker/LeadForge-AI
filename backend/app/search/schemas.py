"""
LeadForge AI — Search Schemas
Pydantic v2 validation and response schemas for search jobs and discovered websites.
"""

from datetime import datetime
from pydantic import BaseModel, Field, ConfigDict


class SearchJobCreate(BaseModel):
    """Payload for starting a new discovery search job."""
    keyword: str = Field(..., min_length=2, max_length=150, description="Keyword e.g. Marketing Agency")
    location: str = Field(..., min_length=2, max_length=150, description="Location e.g. New York")
    search_type: str = Field(default="business", max_length=50, description="Search type")


class DiscoveredWebsiteResponse(BaseModel):
    """Response model for a discovered candidate company website."""
    id: str
    search_job_id: str
    domain: str
    website_url: str
    source: str
    status: str
    attempts: int
    last_processed_at: datetime | None = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)


class SearchJobResponse(BaseModel):
    """Comprehensive response model for a search job including live progress and candidates."""
    id: str
    user_id: str
    keyword: str
    location: str
    search_type: str
    status: str
    progress: int
    total_websites: int
    processed_websites: int
    failed_websites: int
    created_at: datetime
    started_at: datetime | None = None
    finished_at: datetime | None = None
    updated_at: datetime
    discovered_websites: list[DiscoveredWebsiteResponse] = Field(default_factory=list)

    model_config = ConfigDict(from_attributes=True)


class PaginatedSearchHistoryResponse(BaseModel):
    """Paginated search history response."""
    items: list[SearchJobResponse]
    total: int
    page: int
    page_size: int
