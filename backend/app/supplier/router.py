"""
LeadForge AI — Supplier Router
API endpoints for bulk manufacturer discovery and Request for Quotation (RFQ) inquiries.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.auth.models import User
from app.supplier.schemas import (
    SupplierResponse,
    SupplierSearchQuery,
    PaginatedSupplierResponse,
    InquiryCreateRequest,
    InquiryResponse,
)
from app.supplier import service

router = APIRouter(prefix="/suppliers", tags=["Supplier Finder"])


@router.get("/search", response_model=PaginatedSupplierResponse)
async def search_suppliers_endpoint(
    keyword: str | None = Query(None, description="Search keyword e.g. Office chairs, Laptops"),
    category: str | None = Query(None, description="Category filter"),
    location: str | None = Query(None, description="City or Country"),
    max_moq: int | None = Query(None, ge=1, description="Maximum acceptable MOQ"),
    verified_only: bool = Query(False, description="Only show verified manufacturers"),
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Search and filter discovered bulk B2B suppliers and manufacturers."""
    q = SupplierSearchQuery(
        keyword=keyword,
        category=category,
        location=location,
        max_moq=max_moq,
        verified_only=verified_only,
        page=page,
        page_size=page_size,
    )
    return await service.search_suppliers(q, db)


@router.get("/{supplier_id}", response_model=SupplierResponse)
async def get_supplier_endpoint(
    supplier_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Get single supplier details and manufacturing capabilities."""
    return await service.get_supplier_by_id(supplier_id, db)


@router.post("/inquiry", response_model=InquiryResponse, status_code=201)
async def submit_rfq_inquiry_endpoint(
    req: InquiryCreateRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Submit a Request for Quotation (RFQ) bulk inquiry to a supplier."""
    return await service.create_rfq_inquiry(req, current_user.id, db)
