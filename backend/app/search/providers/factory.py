"""
LeadForge AI — Search Provider Factory
Returns the configured search provider implementation.
"""

from app.search.providers.base import BaseSearchProvider
from app.search.providers.duckduckgo_provider import DuckDuckGoSearchProvider


def get_search_provider(provider_name: str = "duckduckgo") -> BaseSearchProvider:
    """Factory dependency returning a SearchProvider instance."""
    if provider_name.lower() in ("duckduckgo", "default"):
        return DuckDuckGoSearchProvider()
    raise ValueError(f"Unknown search provider: {provider_name}")
