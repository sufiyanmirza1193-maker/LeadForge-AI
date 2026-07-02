"""
LeadForge AI — Campaign Router
API endpoints for creating and managing collaboration campaigns and invitations.
"""

from typing import List, Any
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.campaign.schemas import CampaignCreate, CampaignResponse, InvitationCreate, InvitationRespond, InvitationResponse
from app.campaign.service import CampaignService

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


@router.get("", response_model=List[CampaignResponse])
async def list_campaigns(db: AsyncSession = Depends(get_db)) -> Any:
    """List all active campaigns."""
    await CampaignService.seed_sample_campaigns(db)
    return await CampaignService.get_campaigns(db)


@router.post("", response_model=CampaignResponse, status_code=status.HTTP_201_CREATED)
async def create_campaign(data: CampaignCreate, db: AsyncSession = Depends(get_db)) -> Any:
    """Create a new collaboration campaign."""
    # Default brand ID for demo when auth is bypassed or optional
    brand_id = "user-brand-123"
    campaign = await CampaignService.create_campaign(db, brand_id, data)
    return {
        "id": campaign.id,
        "brand_id": campaign.brand_id,
        "title": campaign.title,
        "description": campaign.description,
        "budget": campaign.budget,
        "timeline": campaign.timeline,
        "deliverables": campaign.deliverables,
        "required_platforms": campaign.required_platforms,
        "target_audience": campaign.target_audience,
        "requirements": campaign.requirements,
        "status": campaign.status,
        "created_at": campaign.created_at,
        "updated_at": campaign.updated_at,
        "invitations_count": 0
    }


@router.post("/{campaign_id}/invite", response_model=InvitationResponse, status_code=status.HTTP_201_CREATED)
async def invite_creator_to_campaign(
    campaign_id: str,
    data: InvitationCreate,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Invite a creator to a campaign."""
    brand_id = "user-brand-123"
    invitation = await CampaignService.invite_creator(db, brand_id, campaign_id, data)
    return invitation


@router.post("/invitations/{invitation_id}/respond", response_model=InvitationResponse)
async def respond_to_invitation(
    invitation_id: str,
    data: InvitationRespond,
    db: AsyncSession = Depends(get_db)
) -> Any:
    """Accept or reject a campaign invitation."""
    invitation = await CampaignService.respond_to_invitation(db, invitation_id, data.status)
    if not invitation:
        raise HTTPException(status_code=404, detail="Invitation not found")
    return invitation
