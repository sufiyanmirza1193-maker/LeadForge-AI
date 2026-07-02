"""
LeadForge AI — Search Service
Manages search jobs, provider discovery, database persistence, status lifecycle,
and decoupled background execution.
"""

import asyncio
from datetime import datetime, timezone
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, desc
from fastapi import HTTPException, status

from app.core.database import async_session
from app.search.models import SearchJob, DiscoveredWebsite
from app.search.schemas import SearchJobCreate, PaginatedSearchHistoryResponse, SearchJobResponse
from app.search.providers.factory import get_search_provider
from app.business.models import Business


class SearchJobDispatcher:
    """Decoupled background job dispatcher.
    Designed so local asyncio tasks can later be migrated to Celery or Redis queue
    without changing REST controller or service contracts.
    """
    @classmethod
    def dispatch(cls, job_id: str):
        asyncio.create_task(run_discovery_pipeline(job_id))


async def create_search_job(req: SearchJobCreate, user_id: str, db: AsyncSession) -> SearchJob:
    """Creates a new search job in 'created' status and dispatches background discovery."""
    job = SearchJob(
        user_id=user_id,
        keyword=req.keyword.strip(),
        location=req.location.strip(),
        search_type=req.search_type,
        status="created",
        progress=0,
    )
    db.add(job)
    await db.commit()
    await db.refresh(job)

    # Dispatch background discovery task
    SearchJobDispatcher.dispatch(job.id)
    return job


async def run_discovery_pipeline(job_id: str):
    """Executes provider discovery asynchronously and manages job status lifecycle:
    created -> queued -> discovering -> processing -> completed / failed.
    """
    async with async_session() as db:
        try:
            stmt = select(SearchJob).where(SearchJob.id == job_id)
            res = await db.execute(stmt)
            job = res.scalar_one_or_none()
            if not job:
                return

            # Transition to queued & discovering
            job.status = "queued"
            await db.commit()

            await asyncio.sleep(0.3)  # Small delay for UI transition polling
            job.status = "discovering"
            job.started_at = datetime.now(timezone.utc)
            job.progress = 25
            await db.commit()

            # Execute discovery provider
            provider = get_search_provider("duckduckgo")
            candidates = await provider.discover_websites(job.keyword, job.location)

            job.status = "processing"
            job.progress = 50
            job.total_websites = len(candidates)
            await db.commit()

            # Process candidates and save into DiscoveredWebsite & Business tables
            processed = 0
            for cand in candidates:
                # 1. Create DiscoveredWebsite record
                dw = DiscoveredWebsite(
                    search_job_id=job.id,
                    domain=cand["domain"],
                    website_url=cand["website_url"],
                    source=cand["source"],
                    status="processed",
                    attempts=1,
                    last_processed_at=datetime.now(timezone.utc),
                )
                db.add(dw)

                # 2. Sync with existing Business table if domain not already present
                b_stmt = select(Business).where(Business.website.ilike(f"%{cand['domain']}%"))
                b_res = await db.execute(b_stmt)
                existing_b = b_res.scalars().first()
                if not existing_b:
                    new_business = Business(
                        company_name=cand.get("company_name") or cand["domain"].capitalize(),
                        industry=job.keyword,
                        category=f"{job.keyword} in {job.location}",
                        website=cand["website_url"],
                        city=job.location.split(",")[0].strip(),
                        country="United States",
                        is_verified=True,
                        lead_score=50,
                        score_breakdown=["+35 Real domain discovered via API", "+15 Active corporate website"],
                    )
                    db.add(new_business)

                processed += 1
                job.processed_websites = processed
                # Scale progress between 50 and 95
                job.progress = 50 + int((processed / max(1, len(candidates))) * 45)
                await db.commit()

            # Mark completed
            job.status = "completed"
            job.progress = 100
            job.finished_at = datetime.now(timezone.utc)
            await db.commit()

        except Exception as e:
            print(f"[Discovery Pipeline Error] Job {job_id} failed: {e}")
            job.status = "failed"
            job.progress = 0
            await db.commit()


async def get_search_job_by_id(job_id: str, db: AsyncSession) -> SearchJob:
    """Get live search status and discovered websites."""
    stmt = select(SearchJob).where(SearchJob.id == job_id)
    res = await db.execute(stmt)
    job = res.scalar_one_or_none()
    if not job:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Search job not found.",
        )
    
    # Eagerly fetch discovered websites
    dw_stmt = select(DiscoveredWebsite).where(DiscoveredWebsite.search_job_id == job.id)
    dw_res = await db.execute(dw_stmt)
    job.discovered_websites = list(dw_res.scalars().all())
    return job


async def get_paginated_search_history(
    user_id: str, page: int, page_size: int, db: AsyncSession
) -> PaginatedSearchHistoryResponse:
    """Return paginated search history for the user."""
    offset = (page - 1) * page_size

    count_stmt = select(func.count(SearchJob.id)).where(SearchJob.user_id == user_id)
    count_res = await db.execute(count_stmt)
    total = count_res.scalar() or 0

    stmt = (
        select(SearchJob)
        .where(SearchJob.user_id == user_id)
        .order_by(desc(SearchJob.created_at))
        .offset(offset)
        .limit(page_size)
    )
    res = await db.execute(stmt)
    jobs = list(res.scalars().all())

    # Populate discovered websites for each job
    items = []
    for j in jobs:
        dw_stmt = select(DiscoveredWebsite).where(DiscoveredWebsite.search_job_id == j.id)
        dw_res = await db.execute(dw_stmt)
        j.discovered_websites = list(dw_res.scalars().all())
        items.append(SearchJobResponse.model_validate(j))

    return PaginatedSearchHistoryResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
    )


async def delete_search_job_by_id(job_id: str, user_id: str, db: AsyncSession):
    """Delete a search job record."""
    job = await get_search_job_by_id(job_id, db)
    if job.user_id != user_id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Not authorized to delete this search job.",
        )
    await db.delete(job)
    await db.commit()
