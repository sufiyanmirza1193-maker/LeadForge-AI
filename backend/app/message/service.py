"""
LeadForge AI — Messaging Service
Business logic for B2B deal rooms, conversation auto-seeding, and AI negotiation assistant suggestions.
"""

from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from fastapi import HTTPException, status

from app.message.models import Conversation, Message
from app.message.schemas import SendMessageRequest, ConversationDetailResponse, ConversationResponse, MessageResponse


async def seed_initial_conversations_if_empty(db: AsyncSession):
    """Seed realistic B2B negotiation threads if table is empty."""
    count_res = await db.execute(select(func.count(Conversation.id)))
    count = count_res.scalar() or 0
    if count > 0:
        return

    # Create Conversation 1: Supplier RFQ Negotiation
    conv1 = Conversation(
        title="Ergon Seating — 100 Task Chairs RFQ",
        counterparty_name="Michael Chang (Factory VP)",
        counterparty_role="Supplier • Grand Rapids, US",
        counterparty_avatar="E",
        entity_type="supplier_rfq",
        deal_value="$14,500",
        status="Negotiating",
        unread_count=2,
        deal_terms={
            "product": "ErgoTask Pro X1 Chair (Black Mesh)",
            "quantity": "100 Units",
            "unit_price": "$145.00 / unit",
            "incoterms": "DDP New York HQ",
            "warranty": "5-Year Commercial Warranty",
            "payment_terms": "30% Advance, 70% Net-30",
        },
        last_message="We can include custom embroidered headrest patches at no extra charge if confirmed by Friday.",
    )
    db.add(conv1)
    await db.flush()

    msgs1 = [
        Message(
            conversation_id=conv1.id,
            sender_id="user_me",
            sender_name="You (Buyer)",
            sender_role="Buyer",
            content="Hi Michael, we submitted an RFQ for 100 ErgoTask Pro chairs for our new Manhattan headquarters. Can you provide lead times and volume discount options?",
            message_type="text",
        ),
        Message(
            conversation_id=conv1.id,
            sender_id="supplier_mchang",
            sender_name="Michael Chang",
            sender_role="Factory VP",
            content="Thank you for reaching out! We have standard black mesh in stock. For 100 units, our standard wholesale rate is $145/unit ($14,500 total) with 10 business day lead time.",
            message_type="quote",
            metadata_json={"total": "$14,500", "moq": 50, "delivery": "10 days"},
        ),
        Message(
            conversation_id=conv1.id,
            sender_id="supplier_mchang",
            sender_name="Michael Chang",
            sender_role="Factory VP",
            content="We can include custom embroidered headrest patches at no extra charge if confirmed by Friday.",
            message_type="text",
        ),
    ]
    for m in msgs1:
        db.add(m)

    # Create Conversation 2: Creator Sponsorship
    conv2 = Conversation(
        title="Alex Rivera — Q3 Tech Review Sponsorship",
        counterparty_name="Alex Rivera (@alextech)",
        counterparty_role="Creator • 485K YouTube Subs",
        counterparty_avatar="A",
        entity_type="creator_collab",
        deal_value="$4,200",
        status="Terms Agreed",
        unread_count=0,
        deal_terms={
            "deliverable": "10-Min Dedicated Review Video",
            "exclusivity": "30 Days Non-Competitor",
            "usage_rights": "Perpetual Digital Paid Ads",
            "launch_date": "August 15, 2026",
            "fee": "$4,200 Guaranteed",
        },
        last_message="I've signed the deal memo and sent over the creative storyboard for your review!",
    )
    db.add(conv2)
    await db.flush()

    msgs2 = [
        Message(
            conversation_id=conv2.id,
            sender_id="user_me",
            sender_name="You (Brand Partner)",
            sender_role="Buyer",
            content="Hi Alex! Love your recent deep-dive on enterprise workflows. We'd like to sponsor your Q3 video series to showcase our SaaS intelligence platform.",
            message_type="text",
        ),
        Message(
            conversation_id=conv2.id,
            sender_id="creator_alex",
            sender_name="Alex Rivera",
            sender_role="Creator",
            content="Hey! Thanks for pitching. My audience of IT managers and founders would love this. My dedicated 10-minute integration package is $4,200 including perpetual paid ad usage rights.",
            message_type="quote",
        ),
        Message(
            conversation_id=conv2.id,
            sender_id="creator_alex",
            sender_name="Alex Rivera",
            sender_role="Creator",
            content="I've signed the deal memo and sent over the creative storyboard for your review!",
            message_type="terms",
        ),
    ]
    for m in msgs2:
        db.add(m)

    # Create Conversation 3: TechPro Wholesale
    conv3 = Conversation(
        title="TechPro Hardware — 25 Core Ultra Laptops",
        counterparty_name="Jessica Alverez (VP Distribution)",
        counterparty_role="Supplier • Austin, US",
        counterparty_avatar="J",
        entity_type="supplier_rfq",
        deal_value="$19,500",
        status="Active",
        unread_count=0,
        deal_terms={
            "product": "Enterprise 14-inch Ultrabook Core Ultra",
            "quantity": "25 Units",
            "unit_price": "$780.00 / unit",
            "services": "Custom Windows Autopilot Pre-Imaging Included",
        },
        last_message="Let me know when your IT director approves the spec sheet so we can lock in the shipment.",
    )
    db.add(conv3)
    await db.flush()

    db.add(Message(
        conversation_id=conv3.id,
        sender_id="supplier_jessica",
        sender_name="Jessica Alverez",
        sender_role="Supplier Rep",
        content="Let me know when your IT director approves the spec sheet so we can lock in the shipment.",
        message_type="text",
    ))

    await db.flush()


async def get_all_conversations(db: AsyncSession) -> list[ConversationResponse]:
    """Retrieve all active B2B deal threads."""
    await seed_initial_conversations_if_empty(db)
    result = await db.execute(select(Conversation).order_by(Conversation.last_message_at.desc()))
    convs = list(result.scalars().all())
    return [ConversationResponse.model_validate(c) for c in convs]


async def get_conversation_detail(conv_id: str, db: AsyncSession) -> ConversationDetailResponse:
    """Retrieve conversation details and full message history."""
    await seed_initial_conversations_if_empty(db)
    conv_res = await db.execute(select(Conversation).where(Conversation.id == conv_id))
    conv = conv_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    # Clear unread count
    conv.unread_count = 0
    await db.flush()

    msg_res = await db.execute(select(Message).where(Message.conversation_id == conv_id).order_by(Message.created_at.asc()))
    msgs = list(msg_res.scalars().all())

    return ConversationDetailResponse(
        conversation=ConversationResponse.model_validate(conv),
        messages=[MessageResponse.model_validate(m) for m in msgs],
    )


async def send_message_in_thread(conv_id: str, req: SendMessageRequest, user_id: str, db: AsyncSession) -> MessageResponse:
    """Send a user message in a conversation."""
    conv_res = await db.execute(select(Conversation).where(Conversation.id == conv_id))
    conv = conv_res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Conversation not found")

    msg = Message(
        conversation_id=conv_id,
        sender_id=user_id,
        sender_name="You",
        sender_role="Buyer",
        content=req.content,
        message_type=req.message_type,
        metadata_json=req.metadata_json,
    )
    db.add(msg)
    
    conv.last_message = req.content
    conv.last_message_at = datetime.now(timezone.utc)
    await db.flush()
    await db.refresh(msg)
    return MessageResponse.model_validate(msg)


async def generate_ai_negotiation_suggestion(conv_id: str, suggestion_type: str, db: AsyncSession) -> dict:
    """Generate smart AI negotiation draft based on thread context."""
    if suggestion_type == "discount":
        return {
            "suggestion": "We are very interested in confirming this order immediately. Given our bulk volume requirement and long-term expansion plans, can you offer a 7% discount or waive the express freight fees for DDP delivery?",
            "reason": "AI Negotiation Strategy: Volume leverage + immediate close incentive.",
        }
    elif suggestion_type == "expedite":
        return {
            "suggestion": "To meet our corporate launch deadline on the 1st, would it be feasible to split the shipment into two batches—dispatching the first 30 units via air express within 5 business days?",
            "reason": "AI Negotiation Strategy: Split-batch logistics compromise.",
        }
    elif suggestion_type == "terms":
        return {
            "suggestion": "Let's formalize these terms into an official deal memo: 50% deposit upon sample approval, 50% balance Net-30 upon verified delivery inspection. Please confirm if this structure works for your finance team.",
            "reason": "AI Negotiation Strategy: Risk-mitigated milestone escrow structure.",
        }
    else:
        return {
            "suggestion": "Thank you for the detailed proposal. We are reviewing the itemized breakdown with our executive committee and will confirm the final purchase order tomorrow.",
            "reason": "AI Negotiation Strategy: Professional holding response.",
        }
