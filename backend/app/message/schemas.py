"""
LeadForge AI — Messaging Schemas
Pydantic schemas for conversation threads, messages, and AI deal suggestions.
"""

from datetime import datetime
from pydantic import BaseModel, Field


class MessageResponse(BaseModel):
    """Chat message response."""
    id: str
    conversation_id: str
    sender_id: str
    sender_name: str
    sender_role: str
    content: str
    message_type: str
    metadata_json: dict | None = None
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationResponse(BaseModel):
    """Conversation thread response."""
    id: str
    title: str
    counterparty_name: str
    counterparty_role: str
    counterparty_avatar: str
    entity_type: str
    entity_id: str | None = None
    deal_value: str | None = None
    status: str
    unread_count: int
    deal_terms: dict | None = None
    last_message: str | None = None
    last_message_at: datetime
    created_at: datetime

    model_config = {"from_attributes": True}


class ConversationDetailResponse(BaseModel):
    """Conversation thread with message history."""
    conversation: ConversationResponse
    messages: list[MessageResponse]


class SendMessageRequest(BaseModel):
    """Payload for sending a message."""
    content: str = Field(..., min_length=1)
    message_type: str = Field(default="text")
    metadata_json: dict | None = None


class AISuggestionRequest(BaseModel):
    """Prompt/context for AI negotiation assistant."""
    suggestion_type: str  # e.g., "discount", "expedite", "terms"
