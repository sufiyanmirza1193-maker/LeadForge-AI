"""
LeadForge AI — Messaging Router
API endpoints for B2B deal rooms, negotiation threads, and AI negotiation assistance.
"""

from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user
from app.auth.models import User
from app.message.schemas import (
    ConversationResponse,
    ConversationDetailResponse,
    SendMessageRequest,
    MessageResponse,
    AISuggestionRequest,
)
from app.message import service

router = APIRouter(prefix="/messages", tags=["Messaging & Deal Room"])


@router.get("/conversations", response_model=list[ConversationResponse])
async def list_conversations_endpoint(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve all active B2B negotiation threads for the current user."""
    return await service.get_all_conversations(db)


@router.get("/conversations/{conv_id}", response_model=ConversationDetailResponse)
async def get_conversation_endpoint(
    conv_id: str,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Retrieve full message history and deal room terms."""
    return await service.get_conversation_detail(conv_id, db)


@router.post("/conversations/{conv_id}/messages", response_model=MessageResponse, status_code=201)
async def send_message_endpoint(
    conv_id: str,
    req: SendMessageRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Send a message inside a negotiation thread."""
    return await service.send_message_in_thread(conv_id, req, current_user.id, db)


@router.post("/conversations/{conv_id}/ai-suggest")
async def generate_ai_reply_endpoint(
    conv_id: str,
    req: AISuggestionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Generate smart AI negotiation suggestions based on thread context."""
    return await service.generate_ai_negotiation_suggestion(conv_id, req.suggestion_type, db)
