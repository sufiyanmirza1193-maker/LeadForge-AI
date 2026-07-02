"""
LeadForge AI — Supplier Schemas
Pydantic validation schemas for supplier discovery and RFQ inquiries.
"""

from datetime import datetime
from pydantic import BaseModel, Field


class ProductItem(BaseModel):
    """Top product entry."""
    name: str
    price: str


class SupplierResponse(BaseModel):
    """Public supplier entity response."""
    id: str
    company_name: str
    contact_name: str | None = None
    contact_role: str | None = None
    email: str
    phone: str | None = None
    website: str | None = None
    address: str | None = None
    city: str
    country: str
    category: str
    categories: list[str] | None = None
    min_order_quantity: int
    price_tier: str
    lead_time: str
    sample_policy: str | None = None
    certifications: list[str] | None = None
    description: str | None = None
    top_products: list[dict] | None = None
    rating: float
    review_count: int
    is_verified: bool
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class SupplierSearchQuery(BaseModel):
    """Supplier search query parameters."""
    keyword: str | None = None
    category: str | None = None
    location: str | None = None
    max_moq: int | None = None
    verified_only: bool = False
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class PaginatedSupplierResponse(BaseModel):
    """Paginated supplier list."""
    items: list[SupplierResponse]
    total: int
    page: int
    page_size: int
    total_pages: int


class InquiryCreateRequest(BaseModel):
    """Payload for submitting an RFQ inquiry."""
    supplier_id: str
    product_name: str = Field(..., min_length=2)
    target_quantity: int = Field(..., ge=1)
    target_price_per_unit: str | None = None
    required_delivery_date: str | None = None
    shipping_destination: str = Field(..., min_length=3)
    notes: str | None = None


class InquiryResponse(BaseModel):
    """RFQ response entity."""
    id: str
    supplier_id: str
    user_id: str
    product_name: str
    target_quantity: int
    target_price_per_unit: str | None = None
    required_delivery_date: str | None = None
    shipping_destination: str
    notes: str | None = None
    status: str
    created_at: datetime

    model_config = {"from_attributes": True}
