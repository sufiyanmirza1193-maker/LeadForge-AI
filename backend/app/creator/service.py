"""
LeadForge AI — Creator Service
Business logic for searching creators/influencers, auto-seeding tech/B2B creator directories, and submitting brand collaboration pitches.
"""

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from fastapi import HTTPException, status

from app.creator.models import Creator, CollaborationRequest
from app.creator.schemas import CreatorSearchQuery, PaginatedCreatorResponse, CollaborationCreateRequest


async def seed_initial_creators_if_empty(db: AsyncSession):
    """Seed realistic influencers and B2B creators if table is empty."""
    count_res = await db.execute(select(func.count(Creator.id)))
    count = count_res.scalar() or 0
    if count > 0:
        return

    sample_creators = [
        {
            "display_name": "Alex Rivera",
            "handle": "@alextech_reviews",
            "platform": "YouTube",
            "follower_count": 485000,
            "engagement_rate": 5.4,
            "niche": "Tech & Gadgets",
            "categories": ["SaaS Workflows", "Desk Setups", "AI Software Review", "Hardware Gadgets"],
            "bio": "Senior tech reviewer & software analyst. Breaking down emerging enterprise AI tools and desk ergonomics for half a million professionals.",
            "location": "San Francisco, CA",
            "email": "collabs@alexriveratech.com",
            "profile_url": "https://youtube.com/@alextech_reviews",
            "audience_demographics": {
                "top_regions": ["United States (48%)", "United Kingdom (16%)", "Canada (12%)"],
                "age_split": "25-34 (52%), 35-44 (28%)",
                "audience_type": "Software Engineers, IT Managers, Founders",
            },
            "rate_card": [
                {"deliverable": "Dedicated 10-Min YouTube Integration", "price": "$4,200"},
                {"deliverable": "60-Second Mid-Roll Sponsor Ad", "price": "$2,100"},
                {"deliverable": "YouTube Shorts Quick Demonstration", "price": "$1,400"},
            ],
            "rating": 4.9,
            "completed_campaigns": 42,
            "is_verified": True,
        },
        {
            "display_name": "Sarah Chen",
            "handle": "@sarah_saas_growth",
            "platform": "LinkedIn",
            "follower_count": 142000,
            "engagement_rate": 6.8,
            "niche": "SaaS & AI",
            "categories": ["B2B Growth", "Startup Strategy", "AI Productivity", "Executive Branding"],
            "bio": "Former 3x SaaS CMO turned full-time B2B thought leader. I help enterprise software brands build trust with founders and VP-level decision makers.",
            "location": "New York, NY",
            "email": "sarah@chentures.co",
            "profile_url": "https://linkedin.com/in/sarah-chen-growth",
            "audience_demographics": {
                "top_regions": ["United States (62%)", "Germany (11%)", "Singapore (9%)"],
                "age_split": "30-45 (68%)",
                "audience_type": "C-Suite Executives, Founders, VP of Sales/Marketing",
            },
            "rate_card": [
                {"deliverable": "Viral LinkedIn Carousel Breakdown (10 slides)", "price": "$2,500"},
                {"deliverable": "Dedicated Newsletter Deep-Dive (45k subs)", "price": "$3,000"},
                {"deliverable": "Executive Thought Leadership Video Post", "price": "$1,800"},
            ],
            "rating": 5.0,
            "completed_campaigns": 58,
            "is_verified": True,
        },
        {
            "display_name": "Marcus Vance",
            "handle": "@marcus_builds",
            "platform": "Instagram",
            "follower_count": 310000,
            "engagement_rate": 4.9,
            "niche": "Lifestyle & Setup",
            "categories": ["Ergonomic Furniture", "Minimalist Workspace", "Executive Lifestyle", "Tech Aesthetics"],
            "bio": "Curating ultra-clean architectural office setups and productivity gear for remote entrepreneurs and creative studio executives.",
            "location": "Austin, TX",
            "email": "partnerships@marcusvance.studio",
            "profile_url": "https://instagram.com/marcus_builds",
            "audience_demographics": {
                "top_regions": ["United States (55%)", "Australia (14%)", "UK (12%)"],
                "age_split": "24-38 (74%)",
                "audience_type": "Creative Directors, Designers, Remote Professionals",
            },
            "rate_card": [
                {"deliverable": "Instagram Reel High-Production Showcase", "price": "$2,800"},
                {"deliverable": "Dedicated Carousel Post + Story Link with CTA", "price": "$1,600"},
                {"deliverable": "Complete Workspace Makeover Series Episode", "price": "$5,000"},
            ],
            "rating": 4.8,
            "completed_campaigns": 35,
            "is_verified": True,
        },
        {
            "display_name": "Elena Rostova",
            "handle": "@elenacodes_tiktok",
            "platform": "TikTok",
            "follower_count": 620000,
            "engagement_rate": 7.2,
            "niche": "SaaS & AI",
            "categories": ["Coding Hacks", "DevTools", "AI Automation", "GenZ Tech Workflows"],
            "bio": "Software developer making fast-paced viral short-form videos explaining new AI coding assistants, devtools, and startup hacks.",
            "location": "Seattle, WA",
            "email": "elena@rostovalabs.io",
            "profile_url": "https://tiktok.com/@elenacodes_tiktok",
            "audience_demographics": {
                "top_regions": ["United States (50%)", "Canada (15%)", "Netherlands (10%)"],
                "age_split": "18-28 (81%)",
                "audience_type": "Full-Stack Developers, CS Students, Tech Enthusiasts",
            },
            "rate_card": [
                {"deliverable": "Viral 60-Sec TikTok Demonstration & Hook", "price": "$2,200"},
                {"deliverable": "Simulcast TikTok + Reels + Shorts Bundle", "price": "$3,400"},
            ],
            "rating": 4.9,
            "completed_campaigns": 64,
            "is_verified": True,
        },
        {
            "display_name": "David K. Sterling",
            "handle": "@supplychain_david",
            "platform": "LinkedIn",
            "follower_count": 88000,
            "engagement_rate": 5.9,
            "niche": "B2B Marketing",
            "categories": ["Supply Chain", "Manufacturing Procurement", "Global Logistics", "B2B SaaS"],
            "bio": "20-year veteran procurement strategist. Advising global manufacturers and logistics directors on digital transformation and supplier vetting.",
            "location": "Chicago, IL",
            "email": "david@sterlingprocurement.com",
            "profile_url": "https://linkedin.com/in/david-k-sterling",
            "audience_demographics": {
                "top_regions": ["United States (70%)", "Germany (15%)"],
                "age_split": "35-55 (80%)",
                "audience_type": "Procurement Directors, Supply Chain VPs, Plant Managers",
            },
            "rate_card": [
                {"deliverable": "Industry Analysis Post + Brand Tag", "price": "$1,500"},
                {"deliverable": "Co-Hosted Webinar & Lead Generation Campaign", "price": "$4,000"},
            ],
            "rating": 4.9,
            "completed_campaigns": 19,
            "is_verified": True,
        },
    ]

    for item in sample_creators:
        c = Creator(**item)
        db.add(c)
    await db.flush()


async def search_creators(query: CreatorSearchQuery, db: AsyncSession) -> PaginatedCreatorResponse:
    """Search and filter creator directory."""
    await seed_initial_creators_if_empty(db)

    stmt = select(Creator)

    if query.keyword:
        kw = f"%{query.keyword.lower()}%"
        stmt = stmt.where(
            or_(
                func.lower(Creator.display_name).like(kw),
                func.lower(Creator.handle).like(kw),
                func.lower(Creator.bio).like(kw),
                func.lower(Creator.niche).like(kw),
            )
        )

    if query.platform and query.platform != "All Platforms":
        stmt = stmt.where(func.lower(Creator.platform) == query.platform.lower())

    if query.niche and query.niche != "All Niches":
        stmt = stmt.where(func.lower(Creator.niche) == query.niche.lower())

    if query.min_followers and query.min_followers > 0:
        stmt = stmt.where(Creator.follower_count >= query.min_followers)

    if query.min_engagement and query.min_engagement > 0:
        stmt = stmt.where(Creator.engagement_rate >= query.min_engagement)

    if query.verified_only:
        stmt = stmt.where(Creator.is_verified == True)

    count_stmt = select(func.count()).select_from(stmt.subquery())
    total_res = await db.execute(count_stmt)
    total = total_res.scalar() or 0

    stmt = stmt.order_by(Creator.follower_count.desc()).offset((query.page - 1) * query.page_size).limit(query.page_size)
    result = await db.execute(stmt)
    items = list(result.scalars().all())

    total_pages = (total + query.page_size - 1) // query.page_size if total > 0 else 1

    return PaginatedCreatorResponse(
        items=items,
        total=total,
        page=query.page,
        page_size=query.page_size,
        total_pages=total_pages,
    )


async def get_creator_by_id(creator_id: str, db: AsyncSession) -> Creator:
    """Retrieve single creator profile."""
    result = await db.execute(select(Creator).where(Creator.id == creator_id))
    c = result.scalar_one_or_none()
    if not c:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Creator not found")
    return c


async def create_collaboration_request(req: CollaborationCreateRequest, user_id: str, db: AsyncSession) -> CollaborationRequest:
    """Pitch a campaign to a creator."""
    await get_creator_by_id(req.creator_id, db)

    collab = CollaborationRequest(
        creator_id=req.creator_id,
        user_id=user_id,
        campaign_title=req.campaign_title,
        deliverable_type=req.deliverable_type,
        proposed_budget=req.proposed_budget,
        deadline=req.deadline,
        pitch_message=req.pitch_message,
        status="Pending Review",
    )
    db.add(collab)
    await db.flush()
    await db.refresh(collab)
    return collab
