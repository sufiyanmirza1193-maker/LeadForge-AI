"""
LeadForge AI — FastAPI Application
Main application factory with middleware, routes, and lifespan management.
"""

from contextlib import asynccontextmanager
from collections.abc import AsyncIterator
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import get_settings
from app.core.database import engine, Base
import app.auth.models  # noqa
import app.business.models  # noqa
import app.supplier.models  # noqa
import app.creator.models  # noqa
import app.message.models  # noqa
import app.campaign.models  # noqa
import app.project.models  # noqa
import app.ai_agent.models  # noqa
import app.search.models  # noqa
from app.auth.router import router as auth_router
from app.business.router import router as business_router
from app.supplier.router import router as supplier_router
from app.creator.router import router as creator_router
from app.message.router import router as message_router
from app.analytics.router import router as analytics_router
from app.campaign.router import router as campaign_router
from app.project.router import router as project_router
from app.export.router import router as export_router
from app.ai_agent.router import router as ai_router
from app.search.router import router as search_router

settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncIterator[None]:
    """Application lifespan: startup and shutdown events."""
    # Startup
    print(f"[START] {settings.app_name} v{settings.app_version} starting...")
    print(f"[ENV] Environment: {settings.environment}")
    print(f"[CORS] CORS origins: {settings.cors_origins}")

    # Tables are managed via explicit Alembic migrations
    print("[DB] Database tables managed via Alembic migrations.")

    yield
    # Shutdown
    await engine.dispose()
    print(f"[STOP] {settings.app_name} shutting down...")


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title=settings.app_name,
        description=(
            "The intelligent B2B growth platform connecting businesses, "
            "suppliers, and creators in one powerful ecosystem."
        ),
        version=settings.app_version,
        docs_url="/api/docs",
        redoc_url="/api/redoc",
        openapi_url="/api/openapi.json",
        lifespan=lifespan,
    )

    # CORS Middleware
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    # Include routers
    app.include_router(auth_router, prefix="/api")
    app.include_router(business_router, prefix="/api")
    app.include_router(supplier_router, prefix="/api")
    app.include_router(creator_router, prefix="/api")
    app.include_router(message_router, prefix="/api")
    app.include_router(analytics_router, prefix="/api")
    app.include_router(campaign_router, prefix="/api")
    app.include_router(project_router, prefix="/api")
    app.include_router(export_router, prefix="/api")
    app.include_router(ai_router, prefix="/api")
    app.include_router(search_router, prefix="/api")

    # Health check
    @app.get("/api/health", tags=["Health"])
    async def health_check():
        return {
            "status": "healthy",
            "app": settings.app_name,
            "version": settings.app_version,
            "environment": settings.environment,
        }

    return app


app = create_app()
