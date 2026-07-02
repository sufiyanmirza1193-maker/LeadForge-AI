"""
LeadForge AI — Business Model
SQLAlchemy model for discovered B2B business leads.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Integer, Boolean, DateTime, JSON, Text, Float
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Business(Base):
    """B2B discovered business entity."""

    __tablename__ = "businesses"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    company_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    industry: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    category: Mapped[str] = mapped_column(String(100), nullable=True)
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    
    # Contact Details
    website: Mapped[str | None] = mapped_column(String(255), nullable=True)
    public_email: Mapped[str | None] = mapped_column(String(255), index=True, nullable=True)
    public_phone: Mapped[str | None] = mapped_column(String(100), nullable=True)
    address: Mapped[str | None] = mapped_column(String(300), nullable=True)
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    state: Mapped[str | None] = mapped_column(String(100), nullable=True)
    country: Mapped[str] = mapped_column(String(100), default="United States", nullable=False)
    
    # Founder & Company Metadata
    founder_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    founder_role: Mapped[str | None] = mapped_column(String(100), default="Founder & CEO", nullable=True)
    employee_count: Mapped[str | None] = mapped_column(String(50), default="10-50", nullable=True)
    estimated_revenue: Mapped[str | None] = mapped_column(String(100), default="$1M - $5M", nullable=True)
    rating: Mapped[float] = mapped_column(Float, default=4.5, nullable=False)
    review_count: Mapped[int] = mapped_column(Integer, default=12, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=True, nullable=False)
    
    # Social Media Links stored as JSON structure: {"instagram": "...", "linkedin": "...", "x": "...", "facebook": "...", "threads": "..."}
    social_links: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    
    # AI Lead Scoring details stored as JSON structure: {"score": 85, "reasons": ["+30 Verified Founder Email", ...]}
    lead_score: Mapped[int] = mapped_column(Integer, default=75, index=True, nullable=False)
    score_breakdown: Mapped[list | None] = mapped_column(JSON, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self) -> str:
        return f"<Business {self.company_name} (Score: {self.lead_score})>"
