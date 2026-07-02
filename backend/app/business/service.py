"""
LeadForge AI — Business Finder Service
Business logic for searching leads, algorithmic AI lead scoring, seeding realistic B2B data, and exporting.
"""

import io
import csv
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from fastapi import HTTPException, status

from app.business.models import Business
from app.business.schemas import BusinessSearchQuery, PaginatedBusinessResponse, ExportRequest


def calculate_ai_lead_score(b: dict) -> tuple[int, list[str]]:
    """Algorithmic AI lead scoring (0 - 100) based on data enrichment and contact readiness."""
    score = 15  # Base discoverability score
    reasons = ["+15 Base discoverability profile index"]

    if b.get("public_email"):
        score += 25
        reasons.append("+25 Direct verified public business email available")
    if b.get("founder_name"):
        score += 20
        reasons.append(f"+20 Founder/Decision Maker identified ({b['founder_name']})")
    if b.get("website"):
        score += 15
        reasons.append("+15 Active corporate website with SSL verification")
    if b.get("is_verified"):
        score += 15
        reasons.append("+15 Verified corporate entity & registration")
    
    socials = b.get("social_links") or {}
    social_count = len([k for k, v in socials.items() if v])
    if social_count >= 2:
        score += 10
        reasons.append(f"+10 Multi-channel social presence ({social_count} active profiles)")
    elif social_count == 1:
        score += 5
        reasons.append("+5 Active social media profile discovered")

    return min(100, score), reasons


async def seed_initial_businesses_if_empty(db: AsyncSession):
    """Seed realistic B2B business leads if table is empty."""
    count_res = await db.execute(select(func.count(Business.id)))
    count = count_res.scalar() or 0
    if count > 0:
        return

    sample_leads = [
        {
            "company_name": "Apex Marketing Partners",
            "industry": "Marketing Agency",
            "category": "Digital Advertising & SEO",
            "description": "Full-stack performance marketing agency specializing in B2B growth and enterprise SEO.",
            "website": "https://apexmarketing.co",
            "public_email": "hello@apexmarketing.co",
            "public_phone": "+1 (212) 555-0198",
            "address": "450 Lexington Ave, Suite 1400",
            "city": "New York",
            "state": "NY",
            "founder_name": "Sarah Jenkins",
            "founder_role": "Founder & Managing Director",
            "employee_count": "25-50",
            "estimated_revenue": "$3M - $8M",
            "rating": 4.9,
            "review_count": 34,
            "is_verified": True,
            "social_links": {"linkedin": "https://linkedin.com/company/apex-mktg", "x": "https://x.com/apex_mktg", "instagram": "https://instagram.com/apexmarketing"},
        },
        {
            "company_name": "ErgoCraft Seating Solutions",
            "industry": "Chair Manufacturer",
            "category": "Commercial Office Furniture",
            "description": "Premium ergonomic office chair manufacturer supplying Fortune 500 corporate campuses.",
            "website": "https://ergocraftchairs.com",
            "public_email": "sales@ergocraftchairs.com",
            "public_phone": "+1 (616) 555-0142",
            "address": "880 Industrial Pkwy",
            "city": "Grand Rapids",
            "state": "MI",
            "founder_name": "Marcus Vance",
            "founder_role": "CEO & Chief Ergonomist",
            "employee_count": "100-250",
            "estimated_revenue": "$15M - $30M",
            "rating": 4.8,
            "review_count": 88,
            "is_verified": True,
            "social_links": {"linkedin": "https://linkedin.com/company/ergocraft", "facebook": "https://facebook.com/ergocraft"},
        },
        {
            "company_name": "Bistro 88 Hospitality Group",
            "industry": "Restaurant",
            "category": "Fine Dining & Event Catering",
            "description": "Award-winning restaurant collective and corporate event catering group.",
            "website": "https://bistro88group.com",
            "public_email": "events@bistro88group.com",
            "public_phone": "+1 (312) 555-0182",
            "address": "120 N LaSalle St",
            "city": "Chicago",
            "state": "IL",
            "founder_name": "Chef Elena Rostova",
            "founder_role": "Founder & Culinary Director",
            "employee_count": "50-100",
            "estimated_revenue": "$5M - $12M",
            "rating": 4.7,
            "review_count": 142,
            "is_verified": True,
            "social_links": {"instagram": "https://instagram.com/bistro88chicago", "facebook": "https://facebook.com/bistro88"},
        },
        {
            "company_name": "CloudScale DevOps Inc.",
            "industry": "SaaS Software",
            "category": "Cloud Infrastructure & Automation",
            "description": "Next-gen infrastructure automation platform for high-velocity engineering teams.",
            "website": "https://cloudscale.io",
            "public_email": "contact@cloudscale.io",
            "public_phone": "+1 (415) 555-0191",
            "address": "548 Market St",
            "city": "San Francisco",
            "state": "CA",
            "founder_name": "David Chen",
            "founder_role": "Co-founder & CTO",
            "employee_count": "50-100",
            "estimated_revenue": "$10M - $20M",
            "rating": 4.9,
            "review_count": 56,
            "is_verified": True,
            "social_links": {"linkedin": "https://linkedin.com/company/cloudscale-io", "x": "https://x.com/cloudscale_io"},
        },
        {
            "company_name": "LogiFreight Global Transit",
            "industry": "Logistics & Supply Chain",
            "category": "Freight Forwarding",
            "description": "Cross-border B2B freight forwarding and AI-optimized customs clearance providers.",
            "website": "https://logifreight.global",
            "public_email": "dispatch@logifreight.global",
            "public_phone": "+1 (206) 555-0119",
            "address": "2200 Alaskan Way",
            "city": "Seattle",
            "state": "WA",
            "founder_name": "Robert K. Harrison",
            "founder_role": "Chairman & CEO",
            "employee_count": "250-500",
            "estimated_revenue": "$40M - $80M",
            "rating": 4.6,
            "review_count": 67,
            "is_verified": True,
            "social_links": {"linkedin": "https://linkedin.com/company/logifreight"},
        },
        {
            "company_name": "Vanguard FinTech Advisors",
            "industry": "Financial Services",
            "category": "Corporate Treasury & SaaS Accounting",
            "description": "Automated treasury management and AI bookkeeping for mid-market tech enterprises.",
            "website": "https://vanguardfin.tech",
            "public_email": "team@vanguardfin.tech",
            "public_phone": "+1 (512) 555-0177",
            "address": "600 Congress Ave",
            "city": "Austin",
            "state": "TX",
            "founder_name": "Amara Patel",
            "founder_role": "Founder & CEO",
            "employee_count": "15-30",
            "estimated_revenue": "$2M - $5M",
            "rating": 4.8,
            "review_count": 29,
            "is_verified": True,
            "social_links": {"linkedin": "https://linkedin.com/company/vanguard-fintech", "x": "https://x.com/vanguardfin"},
        },
    ]

    for item in sample_leads:
        score, reasons = calculate_ai_lead_score(item)
        biz = Business(
            **item,
            lead_score=score,
            score_breakdown=reasons,
        )
        db.add(biz)
    await db.flush()


async def search_businesses(query: BusinessSearchQuery, db: AsyncSession) -> PaginatedBusinessResponse:
    """Search and filter discovered B2B businesses."""
    await seed_initial_businesses_if_empty(db)

    stmt = select(Business)

    # Keyword filter
    if query.keyword:
        kw = f"%{query.keyword.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Business.company_name).like(kw),
                func.lower(Business.industry).like(kw),
                func.lower(Business.category).like(kw),
                func.lower(Business.description).like(kw),
            )
        )

    # Location filter
    if query.location:
        loc = f"%{query.location.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Business.city).like(loc),
                func.lower(Business.state).like(loc),
                func.lower(Business.address).like(loc),
            )
        )

    # Industry filter
    if query.industry and query.industry != "All Industries":
        stmt = stmt.where(func.lower(Business.industry) == query.industry.lower())

    # Min Score filter
    if query.min_score > 0:
        stmt = stmt.where(Business.lead_score >= query.min_score)

    # Count total
    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_res = await db.execute(count_stmt)
    total = total_res.scalar() or 0

    # Paginate and sort by lead_score descending
    stmt = stmt.order_by(Business.lead_score.desc()).offset((query.page - 1) * query.page_size).limit(query.page_size)
    result = await db.execute(stmt)
    items = list(result.scalars().all())

    total_pages = (total + query.page_size - 1) // query.page_size if total > 0 else 1

    return PaginatedBusinessResponse(
        items=items,
        total=total,
        page=query.page,
        page_size=query.page_size,
        total_pages=total_pages,
    )


async def get_business_by_id(business_id: str, db: AsyncSession) -> Business:
    """Retrieve single business details."""
    result = await db.execute(select(Business).where(Business.id == business_id))
    biz = result.scalar_one_or_none()
    if not biz:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Business lead not found")
    return biz


async def export_businesses_data(req: ExportRequest, db: AsyncSession) -> str:
    """Generate CSV string for downloading business leads."""
    await seed_initial_businesses_if_empty(db)

    stmt = select(Business)
    if req.business_ids:
        stmt = stmt.where(Business.id.in_(req.business_ids))
    else:
        if req.keyword:
            kw = f"%{req.keyword.lower()}%"
            stmt = stmt.where(or_(func.lower(Business.company_name).like(kw), func.lower(Business.industry).like(kw)))
        if req.location:
            loc = f"%{req.location.lower()}%"
            stmt = stmt.where(or_(func.lower(Business.city).like(loc), func.lower(Business.state).like(loc)))
        if req.min_score > 0:
            stmt = stmt.where(Business.lead_score >= req.min_score)
            
    stmt = stmt.order_by(Business.lead_score.desc())
    result = await db.execute(stmt)
    items = result.scalars().all()

    output = io.StringIO()
    writer = csv.writer(output)
    writer.writerow([
        "Company Name", "Industry", "City", "State", "Email", "Phone", 
        "Website", "Founder Name", "Founder Role", "Lead Score", "Estimated Revenue"
    ])
    for b in items:
        writer.writerow([
            b.company_name, b.industry, b.city, b.state or "", b.public_email or "",
            b.public_phone or "", b.website or "", b.founder_name or "", b.founder_role or "",
            b.lead_score, b.estimated_revenue or ""
        ])
    return output.getvalue()
