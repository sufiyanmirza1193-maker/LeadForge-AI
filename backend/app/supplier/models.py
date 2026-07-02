"""
LeadForge AI — Supplier Models
SQLAlchemy models for verified B2B wholesalers/manufacturers and Request for Quotation (RFQ) inquiries.
"""

import uuid
from datetime import datetime, timezone
from sqlalchemy import String, Integer, Boolean, DateTime, JSON, Text, Float
from sqlalchemy.orm import Mapped, mapped_column

from app.core.database import Base


class Supplier(Base):
    """B2B verified supplier and manufacturer entity."""

    __tablename__ = "suppliers"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    company_name: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    contact_name: Mapped[str | None] = mapped_column(String(150), nullable=True)
    contact_role: Mapped[str | None] = mapped_column(String(100), default="Head of Bulk Sales", nullable=True)
    email: Mapped[str] = mapped_column(String(255), index=True, nullable=False)
    phone: Mapped[str | None] = mapped_column(String(100), nullable=True)
    website: Mapped[str | None] = mapped_column(String(255), nullable=True)
    
    # Location
    address: Mapped[str | None] = mapped_column(String(300), nullable=True)
    city: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    country: Mapped[str] = mapped_column(String(100), default="United States", nullable=False)
    
    # Capabilities & Bulk terms
    category: Mapped[str] = mapped_column(String(100), index=True, nullable=False)
    categories: Mapped[list | None] = mapped_column(JSON, nullable=True)  # List of product tags
    min_order_quantity: Mapped[int] = mapped_column(Integer, default=50, index=True, nullable=False)
    price_tier: Mapped[str] = mapped_column(String(10), default="$$", nullable=False)  # $, $$, $$$, $$$$
    lead_time: Mapped[str] = mapped_column(String(100), default="7-14 business days", nullable=False)
    sample_policy: Mapped[str | None] = mapped_column(String(255), default="Paid samples available upon request (credited to order)", nullable=True)
    certifications: Mapped[list | None] = mapped_column(JSON, nullable=True)  # e.g., ["ISO 9001", "CE", "RoHS"]
    
    description: Mapped[str | None] = mapped_column(Text, nullable=True)
    top_products: Mapped[list | None] = mapped_column(JSON, nullable=True)  # List of dicts [{"name": "Ergo Chair Pro", "price": "$120/unit"}]
    
    rating: Mapped[float] = mapped_column(Float, default=4.8, nullable=False)
    review_count: Mapped[int] = mapped_column(Integer, default=45, nullable=False)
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
        return f"<Supplier {self.company_name} (MOQ: {self.min_order_quantity})>"


class SupplierInquiry(BaseModel if False else Base):
    """RFQ / Bulk inquiry sent by a buyer to a supplier."""

    __tablename__ = "supplier_inquiries"

    id: Mapped[str] = mapped_column(
        String(36),
        primary_key=True,
        default=lambda: str(uuid.uuid4()),
    )
    supplier_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    user_id: Mapped[str] = mapped_column(String(36), index=True, nullable=False)
    
    product_name: Mapped[str] = mapped_column(String(255), nullable=False)
    target_quantity: Mapped[int] = mapped_column(Integer, nullable=False)
    target_price_per_unit: Mapped[str | None] = mapped_column(String(100), nullable=True)
    required_delivery_date: Mapped[str | None] = mapped_column(String(100), nullable=True)
    shipping_destination: Mapped[str] = mapped_column(String(255), nullable=False)
    notes: Mapped[str | None] = mapped_column(Text, nullable=True)
    
    status: Mapped[str] = mapped_column(String(50), default="Submitted", nullable=False)
    
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )
