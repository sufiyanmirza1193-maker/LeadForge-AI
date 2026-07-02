"""
LeadForge AI — Abstract Search Provider Interface
Defines the contract for all candidate company discovery providers.
"""

from abc import ABC, abstractmethod
from typing import TypedDict


class DiscoveredCandidate(TypedDict):
    domain: str
    website_url: str
    source: str
    company_name: str
    city: str


class BaseSearchProvider(ABC):
    """Abstract interface for B2B discovery engines."""

    @abstractmethod
    async def discover_websites(self, keyword: str, location: str) -> list[DiscoveredCandidate]:
        """Discover candidate company websites for a given keyword and location.
        Must return real candidate data without fabricating records.
        """
        pass
