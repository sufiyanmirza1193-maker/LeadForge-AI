"""
LeadForge AI — Messaging Models
SQLAlchemy models for B2B negotiation threads, deal rooms, and AI-suggested contract interactions.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Integer, Boolean, DateTime, JSON, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Conversation(Base):
    """B2B deal room conversation thread."""

    __tablename__ = "conversations"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    title: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    counterparty_name: Mapped[str] = mapped_column(String(255), nullable=False)
    counterparty_role: Mapped[str] = mapped_column(String(100), default="Supplier / Creator", nullable=False)
    counterparty_avatar: Mapped[str] = mapped_column(String(10), default="E", nullable=False)
    
    entity_type: Mapped[str] = mapped_column(String(50), index=True, nullable=False)  # supplier_rfq, creator_collab
    entity_id: Mapped[str | None] = mapped_column(String(36), nullable=True)
    
    deal_value: Mapped[str | None] = mapped_column(String(100), default="$14,500", nullable=True)
    status: Mapped[str] = mapped_column(String(50), default="Negotiating", index=True, nullable=False)  # Active, Negotiating, Terms Agreed
    unread_count: Mapped[int] = mapped_column(Integer, default=1, nullable=False)
    
    # Deal Terms summary
    deal_terms: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    
    last_message: Mapped[str | None] = mapped_column(String(300), nullable=True)
    last_message_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    def __repr__(self) -> str:
        return f"<Conversation {self.title}>"


class Message(Base):
    """Individual chat message within a deal room conversation."""

    __tablename__ = "messages"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    conversation_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    
    sender_id: Mapped[str] = mapped_column(String(36), nullable=False)
    sender_name: Mapped[str] = mapped_column(String(150), nullable=False)
    sender_role: Mapped[str] = mapped_column(String(100), default="User", nullable=False)  # Buyer, Supplier Rep, Creator, AI Assistant
    
    content: Mapped[str] = mapped_column(Text, nullable=False)
    message_type: Mapped[str] = mapped_column(String(50), default="text", nullable=False)  # text, ai_suggestion, quote, terms
    metadata_json: Mapped[dict | None] = mapped_column(JSON, nullable=True)
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
