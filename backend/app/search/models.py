"""
LeadForge AI — Search Models
SQLAlchemy models for SearchJob and DiscoveredWebsite with expanded status lifecycles.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Integer, DateTime, Text, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.core.database import Base


class SearchJob(Base):
    """Represents a discovery search job initiated by a user."""

    __tablename__ = "search_jobs"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    user_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    keyword: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    location: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    search_type: Mapped[str] = mapped_column(String(50), default="business", nullable=False)
    
    # Status lifecycle: created -> queued -> discovering -> processing -> completed / failed / cancelled
    status: Mapped[str] = mapped_column(String(50), default="created", index=True, nullable=False)
    progress: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    
    total_websites: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    processed_websites: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    failed_websites: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
    started_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    finished_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        onupdate=lambda: datetime.now(timezone.utc),
        nullable=False,
    )

    # Relationship to discovered websites
    discovered_websites: Mapped[list["DiscoveredWebsite"]] = relationship(
        "DiscoveredWebsite",
        back_populates="search_job",
        cascade="all, delete-orphan",
    )

    def __repr__(self) -> str:
        return f"<SearchJob {self.id} ({self.keyword} @ {self.location}) [{self.status}]>"


class DiscoveredWebsite(Base):
    """Represents a candidate company website discovered during a search job."""

    __tablename__ = "discovered_websites"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    search_job_id: Mapped[str] = mapped_column(
        String(36),
        ForeignKey("search_jobs.id", ondelete="CASCADE"),
        index=True,
        nullable=False,
    )
    domain: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    website_url: Mapped[str] = mapped_column(String(500), nullable=False)
    source: Mapped[str] = mapped_column(String(100), default="DuckDuckGo Provider", nullable=False)
    
    # Status lifecycle: discovered -> queued -> processed / failed
    status: Mapped[str] = mapped_column(String(50), default="discovered", index=True, nullable=False)
    attempts: Mapped[int] = mapped_column(Integer, default=0, nullable=False)
    
    last_processed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True), nullable=True)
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

    # Relationship back to search job
    search_job: Mapped["SearchJob"] = relationship("SearchJob", back_populates="discovered_websites")

    def __repr__(self) -> str:
        return f"<DiscoveredWebsite {self.domain} [{self.status}]>"
