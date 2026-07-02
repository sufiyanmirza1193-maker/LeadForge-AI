"""
LeadForge AI — Campaign Models
Normalized SQLAlchemy models for collaboration campaigns and creator invitations.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Float, Integer, Boolean, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.core.database import Base


class Campaign(Base):
    """Brand collaboration campaign."""
    __tablename__ = "campaigns"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    brand_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    title = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    budget = Column(Float, nullable=False, default=0.0)
    timeline = Column(String(100), nullable=False)  # e.g., "Q3 2026", "30 Days"
    deliverables = Column(Text, nullable=False)  # JSON or text description of deliverables
    required_platforms = Column(String(255), nullable=False)  # comma separated: "Instagram,YouTube"
    target_audience = Column(String(255), nullable=True)
    requirements = Column(Text, nullable=True)
    status = Column(String(50), default="active")  # active, completed, draft, paused

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    updated_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    invitations = relationship("CampaignInvitation", back_populates="campaign", cascade="all, delete-orphan")


class CampaignInvitation(Base):
    """Invitation sent from a brand to a creator for a specific campaign."""
    __tablename__ = "campaign_invitations"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    campaign_id = Column(String(36), ForeignKey("campaigns.id", ondelete="CASCADE"), nullable=False)
    creator_id = Column(String(36), ForeignKey("creators.id", ondelete="CASCADE"), nullable=False)
    brand_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    status = Column(String(50), default="pending")  # pending, accepted, rejected, negotiating
    proposed_fee = Column(Float, nullable=True)
    message = Column(Text, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    campaign = relationship("Campaign", back_populates="invitations")
