"""
LeadForge AI — Search Discovery Providers Package
"""
from app.search.providers.base import BaseSearchProvider
from app.search.providers.duckduckgo_provider import DuckDuckGoSearchProvider
from app.search.providers.factory import get_search_provider

__all__ = ["BaseSearchProvider", "DuckDuckGoSearchProvider", "get_search_provider"]
