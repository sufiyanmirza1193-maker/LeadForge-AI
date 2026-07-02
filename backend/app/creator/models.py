"""
LeadForge AI — Creator Hub Models
SQLAlchemy models for content creators/influencers and brand collaboration pitches.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Integer, Boolean, DateTime, JSON, Text, Float
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Creator(Base):
    """Influencer and content creator profile."""

    __tablename__ = "creators"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    display_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    handle: Mapped[str] = mapped_column(String(150), index=True, nullable=False)  # e.g., "@alextech"
    platform: Mapped[str] = mapped_column(String(50), index=True, nullable=False)  # YouTube, Instagram, TikTok, LinkedIn
    
    follower_count: Mapped[int] = mapped_column(Integer, index=True, nullable=False)
    engagement_rate: Mapped[float] = mapped_column(Float, index=True, nullable=False)  # Percentage e.g. 4.8
    
    niche: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    categories: Mapped[list | None] = mapped_column(JSON, nullable=True)  # List of strings e.g. ["AI Software", "Workflows"]
    
    bio: Mapped[str | None] = mapped_column(Text, nullable=True)
    location: Mapped[str | None] = mapped_column(String(150), default="United States", nullable=True)
    email: Mapped[str] = mapped_column(String(255), nullable=False)
    profile_url: Mapped[str | None] = mapped_column(String(300), nullable=True)
    
    # Audience Demographics and Rate Card
    audience_demographics: Mapped[dict | None] = mapped_column(JSON, nullable=True)  # {"top_regions": ["US 45%", "UK 18%"], "age": "25-34"}
    rate_card: Mapped[list | None] = mapped_column(JSON, nullable=True)  # [{"deliverable": "Dedicated YouTube Review", "price": "$3,500"}]
    
    rating: Mapped[float] = mapped_column(Float, default=4.9, nullable=False)
    completed_campaigns: Mapped[int] = mapped_column(Integer, default=24, nullable=False)
    is_verified: Mapped[bool] = mapped_column(Boolean, default=True, index=True, nullable=False)
    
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
        return f"<Creator {self.handle} ({self.platform})>"


class CollaborationRequest(Base):
    """Campaign collaboration pitch sent by a brand/user to a creator."""

    __tablename__ = "collaboration_requests"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    creator_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    
    campaign_title: Mapped[str] = mapped_column(String(255), nullable=False)
    deliverable_type: Mapped[str] = mapped_column(String(150), nullable=False)
    proposed_budget: Mapped[str | None] = mapped_column(String(100), nullable=True)
    deadline: Mapped[str | None] = mapped_column(String(100), nullable=True)
    pitch_message: Mapped[str | None] = mapped_column(Text, nullable=True)
    
    status: Mapped[str] = mapped_column(String(50), default="Pending Review", nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
