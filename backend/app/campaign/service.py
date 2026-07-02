"""
LeadForge AI — Campaign Service
Business logic for managing campaigns and creator invitations.
"""

from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.campaign.models import Campaign, CampaignInvitation
from app.campaign.schemas import CampaignCreate, InvitationCreate
from app.auth.models import User


class CampaignService:
    @staticmethod
    async def get_campaigns(db: AsyncSession, user_id: Optional[str] = None) -> List[Dict[str, Any]]:
        stmt = select(Campaign).order_by(Campaign.created_at.desc())
        if user_id:
            stmt = stmt.where(Campaign.brand_id == user_id)
        
        result = await db.execute(stmt)
        campaigns = result.scalars().all()

        output = []
        for c in campaigns:
            # Count invitations
            inv_stmt = select(func.count(CampaignInvitation.id)).where(CampaignInvitation.campaign_id == c.id)
            inv_count = (await db.execute(inv_stmt)).scalar() or 0

            output.append({
                "id": c.id,
                "brand_id": c.brand_id,
                "title": c.title,
                "description": c.description,
                "budget": c.budget,
                "timeline": c.timeline,
                "deliverables": c.deliverables,
                "required_platforms": c.required_platforms,
                "target_audience": c.target_audience,
                "requirements": c.requirements,
                "status": c.status,
                "created_at": c.created_at,
                "updated_at": c.updated_at,
                "invitations_count": inv_count
            })
        return output

    @staticmethod
    async def create_campaign(db: AsyncSession, brand_id: str, data: CampaignCreate) -> Campaign:
        campaign = Campaign(
            brand_id=brand_id,
            title=data.title,
            description=data.description,
            budget=data.budget,
            timeline=data.timeline,
            deliverables=data.deliverables,
            required_platforms=data.required_platforms,
            target_audience=data.target_audience,
            requirements=data.requirements,
            status=data.status or "active"
        )
        db.add(campaign)
        await db.commit()
        await db.refresh(campaign)
        return campaign

    @staticmethod
    async def invite_creator(db: AsyncSession, brand_id: str, campaign_id: str, data: InvitationCreate) -> CampaignInvitation:
        invitation = CampaignInvitation(
            campaign_id=campaign_id,
            creator_id=data.creator_id,
            brand_id=brand_id,
            proposed_fee=data.proposed_fee,
            message=data.message,
            status="pending"
        )
        db.add(invitation)
        await db.commit()
        await db.refresh(invitation)
        return invitation

    @staticmethod
    async def respond_to_invitation(db: AsyncSession, invitation_id: str, status: str) -> Optional[CampaignInvitation]:
        stmt = select(CampaignInvitation).where(CampaignInvitation.id == invitation_id)
        result = await db.execute(stmt)
        invitation = result.scalar_one_or_none()
        if not invitation:
            return None
        invitation.status = status
        await db.commit()
        await db.refresh(invitation)
        return invitation

    @staticmethod
    async def seed_sample_campaigns(db: AsyncSession) -> None:
        """Seed sample campaigns if table is empty."""
        count_stmt = select(func.count(Campaign.id))
        count = (await db.execute(count_stmt)).scalar() or 0
        if count > 0:
            return

        # Get admin/brand user
        user_stmt = select(User).limit(1)
        user = (await db.execute(user_stmt)).scalar_one_or_none()
        brand_id = user.id if user else "user-123"

        sample_campaigns = [
            Campaign(
                brand_id=brand_id,
                title="Q3 AI Workspace Productivity Launch",
                description="Promoting our enterprise AI copilot toolkit to tech professionals and developers across social channels.",
                budget=15000.0,
                timeline="30 Days (Sep 1 - Sep 30)",
                deliverables="1 YouTube Dedicated Video + 2 Instagram Reels + LinkedIn Announcement Post",
                required_platforms="YouTube,LinkedIn,Instagram",
                target_audience="Software Engineers, Founders, Product Managers aged 24-45",
                requirements="Minimum 50K followers, verified tech/coding focus, >4% engagement rate",
                status="active"
            ),
            Campaign(
                brand_id=brand_id,
                title="Sustainable Ergonomic Furniture Showcase",
                description="Highlighting our Tier-1 ergonomic mesh chairs and motorized standing desks for home offices.",
                budget=8500.0,
                timeline="3 Weeks",
                deliverables="1 Instagram Carousel + 2 TikTok Unboxing Videos",
                required_platforms="Instagram,TikTok",
                target_audience="Remote Workers, Design Enthusiasts, Interior Decorators",
                requirements="Clean aesthetic studio setup, USA/UK audience base",
                status="active"
            ),
            Campaign(
                brand_id=brand_id,
                title="Cloud Infrastructure Security Summit Promotion",
                description="Driving VIP attendee registrations for our annual B2B cybersecurity virtual conference.",
                budget=22000.0,
                timeline="45 Days",
                deliverables="2 LinkedIn Thought Leadership Articles + Live Stream Mention",
                required_platforms="LinkedIn,YouTube",
                target_audience="CISOs, IT Directors, DevOps Engineers",
                requirements="Demonstrated authority in cloud security or enterprise software architecture",
                status="active"
            )
        ]

        db.add_all(sample_campaigns)
        await db.commit()
