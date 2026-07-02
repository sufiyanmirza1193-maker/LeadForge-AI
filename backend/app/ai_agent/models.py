"""
LeadForge AI — AI Agent Models
Normalized SQLAlchemy models for logging autonomous AI executions and generated briefs.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey, Text
from app.core.database import Base


class AILog(Base):
    """Log of AI agent execution thoughts and outputs."""
    __tablename__ = "ai_logs"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    agent_name = Column(String(100), nullable=False)  # e.g., "Lead Finder Agent", "Outreach Copywriter"
    prompt_input = Column(Text, nullable=False)
    output_result = Column(Text, nullable=False)
    execution_time_ms = Column(Integer, default=1250)
    status = Column(String(50), default="completed")

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
