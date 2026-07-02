"""
LeadForge AI — AI Agent Schemas
"""

from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class AgentExecuteRequest(BaseModel):
    agent_type: str  # "lead_finder", "supplier_discovery", "creator_match", "outreach_copywriter", "industry_brief"
    prompt: str
    target_industry: Optional[str] = None
    tone: Optional[str] = "Professional"


class AgentExecuteResponse(BaseModel):
    id: str
    agent_name: str
    prompt_input: str
    output_result: str
    execution_time_ms: int
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
