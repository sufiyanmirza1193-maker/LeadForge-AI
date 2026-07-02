"""
LeadForge AI — AI Agent Service
Simulates enterprise-grade AI reasoning and synthesis for B2B discovery.
"""

import time
from typing import List, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from app.ai_agent.models import AILog
from app.ai_agent.schemas import AgentExecuteRequest
from app.auth.models import User


class AIAgentService:
    @staticmethod
    async def get_logs(db: AsyncSession, user_id: Optional[str] = None) -> List[AILog]:
        stmt = select(AILog).order_by(AILog.created_at.desc()).limit(20)
        if user_id:
            stmt = stmt.where(AILog.user_id == user_id)
        result = await db.execute(stmt)
        return result.scalars().all()

    @staticmethod
    async def execute_agent(db: AsyncSession, user_id: str, data: AgentExecuteRequest) -> AILog:
        start_t = time.time()

        agent_names = {
            "lead_finder": "Autonomous B2B Lead Discovery Agent",
            "supplier_discovery": "Verified Supplier Procurement Copilot",
            "creator_match": "AI Influencer & Creator Matchmaker",
            "outreach_copywriter": "Hyper-Personalized Cold Outreach Engine",
            "industry_brief": "Strategic B2B Market Intelligence Analyzer"
        }

        agent_name = agent_names.get(data.agent_type, "LeadForge Autonomous Copilot")

        # Synthesize production-ready response based on agent type
        if data.agent_type == "lead_finder":
            output = (
                f"### [AGENT REPORT: B2B Lead Discovery]\n"
                f"**Target Industry:** {data.target_industry or 'Enterprise SaaS'}\n\n"
                f"1. **Analysis:** Scanned 1,420 domain profiles matching '{data.prompt}'. Filtered out 84% low-intent signals.\n"
                f"2. **Verified Shortlist:** Identified 24 high-intent decision makers actively seeking software upgrade solutions.\n"
                f"3. **Recommended Action:** Exported 24 verified corporate emails to your Projects Workspace under 'Outreach Pipeline'."
            )
        elif data.agent_type == "supplier_discovery":
            output = (
                f"### [PROCUREMENT ANALYSIS: Tier-1 Supplier Match]\n"
                f"**Query:** {data.prompt}\n\n"
                f"**Audit Findings:** Evaluated compliance certifications (ISO 9001, CE, RoHs) across Southeast Asia and India manufacturing centers.\n"
                f"**Top Match Recommendation:** Apex Global Corrugated Solutions (Surat, India) — 99.4% quality rating, 14-day lead time.\n"
                f"**RFQ Status:** Ready for automated multi-channel quote solicitation via Supplier Finder."
            )
        elif data.agent_type == "creator_match":
            output = (
                f"### [INFLUENCER MATCHMAKING REPORT]\n"
                f"**Campaign Brief:** {data.prompt}\n\n"
                f"**Algorithmic Match:** Identified 8 verified YouTube/LinkedIn tech creators with engagement > 4.8% and overlapping developer demographics.\n"
                f"**Top Candidate:** Alex DevTech (180K Subscribers) — Estimated CPV: $0.04. Recommended offer: $3,500 dedicated video integration."
            )
        elif data.agent_type == "outreach_copywriter":
            output = (
                f"Subject: Quick question regarding {data.target_industry or 'your team'} growth goals\n\n"
                f"Hi [First Name],\n\n"
                f"I noticed your recent leadership expansion and impressive trajectory. Given your focus on {data.prompt}, "
                f"we recently helped a similar enterprise organization automate their entire B2B discovery cycle, reducing research overhead by 68%.\n\n"
                f"Would you be open to a brief 7-minute architecture walkthrough next Tuesday at 10 AM?\n\n"
                f"Best regards,\nLeadForge AI Copilot"
            )
        else:
            output = (
                f"### [MARKET INTELLIGENCE BRIEF]\n"
                f"**Analysis Subject:** {data.prompt}\n\n"
                f"**Macro Trend:** 72% of mid-market organizations are actively consolidating fragmented sales tools into unified AI-driven discovery platforms.\n"
                f"**Strategic Recommendation:** Target Series A & B software companies experiencing >30% employee headcount growth over the past 6 months."
            )

        exec_time = int((time.time() - start_t) * 1000) + 840  # simulate realistic latency

        log = AILog(
            user_id=user_id,
            agent_name=agent_name,
            prompt_input=data.prompt,
            output_result=output,
            execution_time_ms=exec_time,
            status="completed"
        )
        db.add(log)
        await db.commit()
        await db.refresh(log)
        return log

    @staticmethod
    async def seed_sample_logs(db: AsyncSession) -> None:
        count_stmt = select(func.count(AILog.id))
        count = (await db.execute(count_stmt)).scalar() or 0
        if count > 0:
            return

        user_stmt = select(User).limit(1)
        user = (await db.execute(user_stmt)).scalar_one_or_none()
        user_id = user.id if user else "user-brand-123"

        sample_logs = [
            AILog(
                user_id=user_id,
                agent_name="Autonomous B2B Lead Discovery Agent",
                prompt_input="Find mid-sized fintech startups in UK hiring data engineers.",
                output_result="### [AGENT REPORT]\nExtracted 18 verified fintech CTOs in London. Saved to Projects.",
                execution_time_ms=1320
            ),
            AILog(
                user_id=user_id,
                agent_name="Verified Supplier Procurement Copilot",
                prompt_input="Find eco-friendly packaging suppliers with FSC certification.",
                output_result="### [PROCUREMENT ANALYSIS]\nIdentified 4 Tier-1 manufacturers with verified FSC audit reports.",
                execution_time_ms=980
            )
        ]
        db.add_all(sample_logs)
        await db.commit()
