"""
LeadForge AI — Export Schemas
"""

from datetime import datetime
from pydantic import BaseModel, ConfigDict
from typing import Optional


class ExportCreate(BaseModel):
    file_name: str
    file_format: str
    module_source: str
    row_count: int
    file_size_kb: Optional[int] = 50


class ExportResponse(BaseModel):
    id: str
    user_id: str
    file_name: str
    file_format: str
    module_source: str
    row_count: int
    file_size_kb: int
    download_url: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
