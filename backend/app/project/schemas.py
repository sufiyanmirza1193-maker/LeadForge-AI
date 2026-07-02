"""
LeadForge AI — Project Schemas
Pydantic schemas for project creation and item tracking.
"""

from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import Optional, List


class ProjectCreate(BaseModel):
    name: str
    description: Optional[str] = None
    category: Optional[str] = "General"


class ProjectItemCreate(BaseModel):
    entity_type: str  # business, supplier, creator
    entity_id: str
    notes: Optional[str] = None


class ProjectItemResponse(BaseModel):
    id: str
    project_id: str
    entity_type: str
    entity_id: str
    notes: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class ProjectResponse(BaseModel):
    id: str
    owner_id: str
    name: str
    description: Optional[str] = None
    category: str
    status: str
    created_at: datetime
    updated_at: datetime
    items_count: int = 0

    model_config = ConfigDict(from_attributes=True)
