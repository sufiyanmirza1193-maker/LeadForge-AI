"""
LeadForge AI — AI Agent Router
"""

from typing import List, Any
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.ai_agent.schemas import AgentExecuteRequest, AgentExecuteResponse
from app.ai_agent.service import AIAgentService

router = APIRouter(prefix="/ai", tags=["AI Copilot"])


@router.get("/logs", response_model=List[AgentExecuteResponse])
async def list_ai_logs(db: AsyncSession = Depends(get_db)) -> Any:
    await AIAgentService.seed_sample_logs(db)
    return await AIAgentService.get_logs(db)


@router.post("/agents/execute", response_model=AgentExecuteResponse, status_code=status.HTTP_201_CREATED)
async def execute_agent_workflow(data: AgentExecuteRequest, db: AsyncSession = Depends(get_db)) -> Any:
    user_id = "user-brand-123"
    return await AIAgentService.execute_agent(db, user_id, data)
