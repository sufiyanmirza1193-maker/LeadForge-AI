"""
LeadForge AI — Project Service
Business logic for workspace folders and saved lead lists.
"""

from typing import List, Dict, Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.project.models import Project, ProjectItem
from app.project.schemas import ProjectCreate, ProjectItemCreate
from app.auth.models import User


class ProjectService:
    @staticmethod
    async def get_projects(db: AsyncSession, owner_id: Optional[str] = None) -> List[Dict[str, Any]]:
        stmt = select(Project).order_by(Project.created_at.desc())
        if owner_id:
            stmt = stmt.where(Project.owner_id == owner_id)
        
        result = await db.execute(stmt)
        projects = result.scalars().all()

        output = []
        for p in projects:
            count_stmt = select(func.count(ProjectItem.id)).where(ProjectItem.project_id == p.id)
            items_count = (await db.execute(count_stmt)).scalar() or 0

            output.append({
                "id": p.id,
                "owner_id": p.owner_id,
                "name": p.name,
                "description": p.description,
                "category": p.category,
                "status": p.status,
                "created_at": p.created_at,
                "updated_at": p.updated_at,
                "items_count": items_count
            })
        return output

    @staticmethod
    async def create_project(db: AsyncSession, owner_id: str, data: ProjectCreate) -> Project:
        project = Project(
            owner_id=owner_id,
            name=data.name,
            description=data.description,
            category=data.category or "General"
        )
        db.add(project)
        await db.commit()
        await db.refresh(project)
        return project

    @staticmethod
    async def add_item_to_project(db: AsyncSession, project_id: str, data: ProjectItemCreate) -> ProjectItem:
        item = ProjectItem(
            project_id=project_id,
            entity_type=data.entity_type,
            entity_id=data.entity_id,
            notes=data.notes
        )
        db.add(item)
        await db.commit()
        await db.refresh(item)
        return item

    @staticmethod
    async def seed_sample_projects(db: AsyncSession) -> None:
        """Seed sample projects if empty."""
        count_stmt = select(func.count(Project.id))
        count = (await db.execute(count_stmt)).scalar() or 0
        if count > 0:
            return

        user_stmt = select(User).limit(1)
        user = (await db.execute(user_stmt)).scalar_one_or_none()
        owner_id = user.id if user else "user-brand-123"

        sample_projects = [
            Project(
                owner_id=owner_id,
                name="Q3 APAC Logistics Sourcing Pipeline",
                description="Shortlisted verified Tier-1 packaging and corrugated box manufacturers in Southeast Asia.",
                category="Sourcing"
            ),
            Project(
                owner_id=owner_id,
                name="Enterprise Tech SaaS Outbound Leads",
                description="High-intent B2B marketing agencies and IT consultancy leads extracted from New Delhi & Mumbai.",
                category="Outreach"
            ),
            Project(
                owner_id=owner_id,
                name="AI Productivity Influencer Shortlist",
                description="Top tech creators and developers on YouTube & LinkedIn slated for Q4 product walkthroughs.",
                category="Influencer Roster"
            )
        ]

        db.add_all(sample_projects)
        await db.commit()
