"""
LeadForge AI — Export Router
"""

from typing import List, Any
from fastapi import APIRouter, Depends, status
from sqlalchemy.ext.asyncio import AsyncSession
from app.core.database import get_db
from app.export.schemas import ExportCreate, ExportResponse
from app.export.service import ExportService

router = APIRouter(prefix="/exports", tags=["Exports"])


@router.get("", response_model=List[ExportResponse])
async def list_exports(db: AsyncSession = Depends(get_db)) -> Any:
    await ExportService.seed_sample_exports(db)
    return await ExportService.get_exports(db)


@router.post("", response_model=ExportResponse, status_code=status.HTTP_201_CREATED)
async def create_export(data: ExportCreate, db: AsyncSession = Depends(get_db)) -> Any:
    user_id = "user-brand-123"
    return await ExportService.create_export_record(db, user_id, data)
