"""
LeadForge AI — Export Service
"""

from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.export.models import ExportRecord
from app.export.schemas import ExportCreate
from app.auth.models import User


class ExportService:
    @staticmethod
    async def get_exports(db: AsyncSession, user_id: Optional[str] = None) -> List[ExportRecord]:
        stmt = select(ExportRecord).order_by(ExportRecord.created_at.desc())
        if user_id:
            stmt = stmt.where(ExportRecord.user_id == user_id)
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def create_export_record(db: AsyncSession, user_id: str, data: ExportCreate) -> ExportRecord:
        record = ExportRecord(
            user_id=user_id,
            file_name=data.file_name,
            file_format=data.file_format,
            module_source=data.module_source,
            row_count=data.row_count,
            file_size_kb=data.file_size_kb or 45,
            download_url=f"/api/exports/download/{data.file_name}"
        )
        db.add(record)
        await db.commit()
        await db.refresh(record)
        return record

    @staticmethod
    async def seed_sample_exports(db: AsyncSession) -> None:
        count_stmt = select(func.count(ExportRecord.id))
        count = (await db.execute(count_stmt)).scalar() or 0
        if count > 0:
            return

        user_stmt = select(User).limit(1)
        user = (await db.execute(user_stmt)).scalar_one_or_none()
        user_id = user.id if user else "user-brand-123"

        sample_exports = [
            ExportRecord(
                user_id=user_id,
                file_name="verified_digital_agencies_mumbai_q3.xlsx",
                file_format="xlsx",
                module_source="Business Finder",
                row_count=142,
                file_size_kb=88,
                download_url="/api/exports/download/verified_digital_agencies_mumbai_q3.xlsx"
            ),
            ExportRecord(
                user_id=user_id,
                file_name="tier1_corrugated_suppliers_apac.csv",
                file_format="csv",
                module_source="Supplier Finder",
                row_count=64,
                file_size_kb=32,
                download_url="/api/exports/download/tier1_corrugated_suppliers_apac.csv"
            ),
            ExportRecord(
                user_id=user_id,
                file_name="ai_developer_creators_roster.xlsx",
                file_format="xlsx",
                module_source="Creator Hub",
                row_count=28,
                file_size_kb=41,
                download_url="/api/exports/download/ai_developer_creators_roster.xlsx"
            )
        ]

        db.add_all(sample_exports)
        await db.commit()
