"""
LeadForge AI — Export Models
Normalized SQLAlchemy models for tracking generated datasets (.xlsx, .csv).
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, ForeignKey
from app.core.database import Base


class ExportRecord(Base):
    """Log of exported datasets."""
    __tablename__ = "export_records"

    id = Column(String(36), primary_key=True, default=lambda: str(uuid.uuid4()))
    user_id = Column(String(36), ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    file_name = Column(String(255), nullable=False)
    file_format = Column(String(20), nullable=False)  # "xlsx", "csv"
    module_source = Column(String(50), nullable=False)  # "Business Finder", "Supplier Finder", "Creator Hub"
    row_count = Column(Integer, default=0)
    file_size_kb = Column(Integer, default=45)
    download_url = Column(String(500), nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
