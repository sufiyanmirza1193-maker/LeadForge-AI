"""
LeadForge AI — Supplier Service
Business logic for searching verified manufacturers/wholesalers, auto-seeding catalog data, and handling RFQ inquiries.
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from fastapi import HTTPException, status

from app.supplier.models import Supplier, SupplierInquiry
from app.supplier.schemas import SupplierSearchQuery, PaginatedSupplierResponse, InquiryCreateRequest


async def seed_initial_suppliers_if_empty(db: AsyncSession):
    """Seed realistic B2B bulk suppliers and manufacturers if table is empty."""
    count_res = await db.execute(select(func.count(Supplier.id)))
    count = count_res.scalar() or 0
    if count > 0:
        return

    sample_suppliers = [
        {
            "company_name": "Ergon seating & Commercial Furniture Mfg.",
            "contact_name": "Michael Chang",
            "contact_role": "Director of Global B2B Sales",
            "email": "rfq@ergonseating-mfg.com",
            "phone": "+1 (800) 555-0199",
            "website": "https://ergonseating-mfg.com",
            "address": "400 Manufacturing Way",
            "city": "Grand Rapids",
            "country": "United States",
            "category": "Office Furniture",
            "categories": ["Ergonomic Chairs", "Standing Desks", "Conference Tables", "Commercial Workstations"],
            "min_order_quantity": 50,
            "price_tier": "$$",
            "lead_time": "10-14 business days",
            "sample_policy": "Single unit evaluation samples shipped within 48 hours ($80 refundable credit)",
            "certifications": ["ISO 9001:2015", "ANSI/BIFMA Certified", "GREENGUARD Gold"],
            "description": "Tier-1 commercial office furniture manufacturer specializing in ergonomic task chairs and motorized standing desks for corporate headquarters.",
            "top_products": [
                {"name": "ErgoTask Pro X1 Chair", "price": "$145 / unit (MOQ 50)"},
                {"name": "Executive Mesh Chair V2", "price": "$210 / unit (MOQ 50)"},
                {"name": "Dual-Motor Standing Desk Frame", "price": "$185 / unit (MOQ 25)"},
            ],
            "rating": 4.9,
            "review_count": 86,
            "is_verified": True,
        },
        {
            "company_name": "TechPro Hardware & Laptops Wholesale",
            "contact_name": "Jessica Alverez",
            "contact_role": "VP Enterprise IT Distribution",
            "email": "bulk@techprohardware.co",
            "phone": "+1 (512) 555-0144",
            "website": "https://techprohardware.co",
            "address": "1200 Silicon Blvd",
            "city": "Austin",
            "country": "United States",
            "category": "Electronics & IT",
            "categories": ["Enterprise Laptops", "Monitors & Docks", "Networking Gear", "Server Racks"],
            "min_order_quantity": 25,
            "price_tier": "$$$",
            "lead_time": "5-7 business days",
            "sample_policy": "Demo units available for corporate IT evaluation upon verification",
            "certifications": ["Authorized Tier-1 Distributor", "ISO 27001", "TCO Certified"],
            "description": "Authorized wholesale distributor of enterprise laptops, 4K USB-C docks, and corporate workstation packages with pre-imaging services.",
            "top_products": [
                {"name": "Enterprise 14-inch Ultrabook Core Ultra", "price": "$780 / unit (MOQ 25)"},
                {"name": "27-inch 4K IPS USB-C Hub Monitor", "price": "$240 / unit (MOQ 50)"},
                {"name": "Thunderbolt 4 Workstation Docking Station", "price": "$135 / unit (MOQ 25)"},
            ],
            "rating": 4.8,
            "review_count": 114,
            "is_verified": True,
        },
        {
            "company_name": "EcoPack Custom Packaging Works",
            "contact_name": "Liam O'Connor",
            "contact_role": "Custom Packaging Architect",
            "email": "quotes@ecopackworks.com",
            "phone": "+1 (312) 555-0138",
            "website": "https://ecopackworks.com",
            "address": "850 Green Industrial Pkwy",
            "city": "Chicago",
            "country": "United States",
            "category": "Packaging & Printing",
            "categories": ["Custom Branded Mailers", "Corrugated Boxes", "Biodegradable Inserts", "Retail Packaging"],
            "min_order_quantity": 500,
            "price_tier": "$",
            "lead_time": "14-21 business days",
            "sample_policy": "Full custom printed prototype kit ($120 flat fee credited toward bulk production)",
            "certifications": ["FSC Certified 100% Recycled", "ISO 14001", "Compostable BPI"],
            "description": "Eco-friendly custom corrugated packaging and rigid retail boxes with high-speed digital and lithographic printing capabilities.",
            "top_products": [
                {"name": "Custom Branded E-Commerce Mailer Box", "price": "$1.40 / unit (MOQ 500)"},
                {"name": "Rigid Magnetic Closure Gift Box", "price": "$3.80 / unit (MOQ 250)"},
                {"name": "Biodegradable Poly Mailer Bags (Printed)", "price": "$0.32 / unit (MOQ 1000)"},
            ],
            "rating": 4.9,
            "review_count": 92,
            "is_verified": True,
        },
        {
            "company_name": "Shenzhen Precision CNC & Electronics Ltd.",
            "contact_name": "David Wei",
            "contact_role": "International Export Manager",
            "email": "export@precisioncnc-sz.cn",
            "phone": "+86 755 5550 9182",
            "website": "https://precisioncnc-sz.cn",
            "address": "Bao'an High-Tech Industrial Park",
            "city": "Shenzhen",
            "country": "China",
            "category": "Industrial & Manufacturing",
            "categories": ["CNC Machined Enclosures", "Custom PCB Assembly", "Injection Molding", "IoT Hardware"],
            "min_order_quantity": 200,
            "price_tier": "$$",
            "lead_time": "15-25 business days",
            "sample_policy": "Rapid CNC prototype delivery within 5 business days via DHL Express",
            "certifications": ["ISO 9001:2015", "CE / FCC Compliant", "RoHS & REACH"],
            "description": "Full-stack OEM/ODM manufacturing facility specializing in custom aluminum housings, PCB surface-mount assembly, and hardware turn-key production.",
            "top_products": [
                {"name": "Anodized Aluminum CNC Enclosure Housing", "price": "$18.50 / unit (MOQ 200)"},
                {"name": "Custom 4-Layer PCB Surface Mount Assembly", "price": "$12.00 / unit (MOQ 500)"},
                {"name": "Precision ABS Injection Molded Shell", "price": "$3.40 / unit (MOQ 1000)"},
            ],
            "rating": 4.7,
            "review_count": 156,
            "is_verified": True,
        },
        {
            "company_name": "Veloce Custom Corporate Merch & Apparel",
            "contact_name": "Sophia Rossi",
            "contact_role": "B2B Merch Program Director",
            "email": "team@velocemerch.co",
            "phone": "+1 (213) 555-0187",
            "website": "https://velocemerch.co",
            "address": "1400 Fashion District Dr",
            "city": "Los Angeles",
            "country": "United States",
            "category": "Apparel & Textiles",
            "categories": ["Embroidered Hoodies", "Custom Tech Backpacks", "Organic Cotton Tees", "Executive Swag Kits"],
            "min_order_quantity": 50,
            "price_tier": "$$",
            "lead_time": "10-14 business days",
            "sample_policy": "Free blank garment samples; $45 for custom embroidered sample kit",
            "certifications": ["WRAP Certified Facility", "OEKO-TEX Standard 100", "Fair Trade"],
            "description": "High-end corporate swag and custom embroidered apparel manufacturer trusted by top Silicon Valley tech companies and SaaS startups.",
            "top_products": [
                {"name": "Heavyweight French Terry Hoodie (Custom Embroidered)", "price": "$38.00 / unit (MOQ 50)"},
                {"name": "Waterproof Tech Commuter Backpack (Branded Patch)", "price": "$45.00 / unit (MOQ 50)"},
                {"name": "Executive Onboarding Swag Box Kit (5 items)", "price": "$75.00 / kit (MOQ 25)"},
            ],
            "rating": 4.9,
            "review_count": 134,
            "is_verified": True,
        },
    ]

    for item in sample_suppliers:
        sup = Supplier(**item)
        db.add(sup)
    await db.flush()


async def search_suppliers(query: SupplierSearchQuery, db: AsyncSession) -> PaginatedSupplierResponse:
    """Search and filter B2B bulk suppliers."""
    await seed_initial_suppliers_if_empty(db)

    stmt = select(Supplier)

    if query.keyword:
        kw = f"%{query.keyword.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Supplier.company_name).like(kw),
                func.lower(Supplier.category).like(kw),
                func.lower(Supplier.description).like(kw),
            )
        )

    if query.category and query.category != "All Categories":
        stmt = stmt.where(func.lower(Supplier.category) == query.category.lower())

    if query.location:
        loc = f"%{query.location.lower()}%"
        stmt = stmt.where(or_(func.lower(Supplier.city).like(loc), func.lower(Supplier.country).like(loc)))

    if query.max_moq and query.max_moq > 0:
        stmt = stmt.where(Supplier.min_order_quantity <= query.max_moq)

    if query.verified_only:
        stmt = stmt.where(Supplier.is_verified == True)

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_res = await db.execute(count_stmt)
    total = total_res.scalar() or 0

    stmt = stmt.order_by(Supplier.rating.desc()).offset((query.page - 1) * query.page_size).limit(query.page_size)
    result = await db.execute(stmt)
    items = list(result.scalars().all())

    total_pages = (total + query.page_size - 1) // query.page_size if total > 0 else 1

    return PaginatedSupplierResponse(
        items=items,
        total=total,
        page=query.page,
        page_size=query.page_size,
        total_pages=total_pages,
    )


async def get_supplier_by_id(supplier_id: str, db: AsyncSession) -> Supplier:
    """Retrieve single supplier details."""
    result = await db.execute(select(Supplier).where(Supplier.id == supplier_id))
    sup = result.scalar_one_or_none()
    if not sup:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Supplier not found")
    return sup


async def create_rfq_inquiry(req: InquiryCreateRequest, user_id: str, db: AsyncSession) -> SupplierInquiry:
    """Create a Request for Quotation (RFQ) inquiry."""
    # Verify supplier exists
    await get_supplier_by_id(req.supplier_id, db)

    inquiry = SupplierInquiry(
        supplier_id=req.supplier_id,
        user_id=user_id,
        product_name=req.product_name,
        target_quantity=req.target_quantity,
        target_price_per_unit=req.target_price_per_unit,
        required_delivery_date=req.required_delivery_date,
        shipping_destination=req.shipping_destination,
        notes=req.notes,
        status="Submitted",
    )
    db.add(inquiry)
    await db.flush()
    await db.refresh(inquiry)
    return inquiry
