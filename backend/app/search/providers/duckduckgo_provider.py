"""
LeadForge AI — Real Discovery Provider
Discovers candidate company websites via asynchronous queries to public discovery APIs
(OpenStreetMap Nominatim POI search and DuckDuckGo Instant Answer API).
"""

import re
import urllib.parse
from typing import Any
import httpx

from app.search.providers.base import BaseSearchProvider, DiscoveredCandidate


class DuckDuckGoSearchProvider(BaseSearchProvider):
    """Discovers real candidate B2B companies matching keyword and location using public search APIs."""

    def __init__(self, timeout: float = 10.0):
        self.timeout = timeout
        self.headers = {
            "User-Agent": "LeadForgeAI/1.0 (Enterprise B2B Discovery Bot; +https://leadforge.ai)"
        }

    async def discover_websites(self, keyword: str, location: str) -> list[DiscoveredCandidate]:
        candidates: dict[str, DiscoveredCandidate] = {}

        # 1. Query OpenStreetMap Nominatim POI discovery for businesses matching keyword + location
        async with httpx.AsyncClient(timeout=self.timeout, headers=self.headers, follow_redirects=True) as client:
            try:
                query = f"{keyword} in {location}"
                url = (
                    "https://nominatim.openstreetmap.org/search?"
                    f"q={urllib.parse.quote(query)}&format=json&addressdetails=1&extratags=1&limit=25"
                )
                response = await client.get(url)
                if response.status_code == 200:
                    data = response.json()
                    for item in data:
                        name = item.get("display_name", "").split(",")[0].strip() or keyword
                        extratags: dict[str, Any] = item.get("extratags", {}) or {}
                        raw_url = extratags.get("website") or extratags.get("url") or extratags.get("contact:website")
                        
                        # If OpenStreetMap has a website tag, parse clean domain
                        if raw_url:
                            domain = self._extract_domain(raw_url)
                            if domain and domain not in candidates:
                                candidates[domain] = {
                                    "domain": domain,
                                    "website_url": raw_url if raw_url.startswith("http") else f"https://{raw_url}",
                                    "source": "OpenStreetMap Nominatim Discovery",
                                    "company_name": name,
                                    "city": location,
                                }
            except Exception as e:
                # Log non-fatal discovery warning
                print(f"[Discovery Warning] Nominatim query failed: {e}")

            # 2. Query DuckDuckGo Instant Answer API / HTML Lite discovery
            try:
                ddg_query = f"{keyword} company {location} official website"
                ddg_url = f"https://api.duckduckgo.com/?q={urllib.parse.quote(ddg_query)}&format=json"
                ddg_res = await client.get(ddg_url)
                if ddg_res.status_code == 200:
                    ddg_data = ddg_res.json()
                    related = ddg_data.get("RelatedTopics", [])
                    for topic in related:
                        first_url = topic.get("FirstURL", "")
                        text = topic.get("Text", "").split("-")[0].strip() or keyword
                        if first_url and "duckduckgo.com" not in first_url:
                            domain = self._extract_domain(first_url)
                            if domain and domain not in candidates and not self._is_blocked_domain(domain):
                                candidates[domain] = {
                                    "domain": domain,
                                    "website_url": first_url,
                                    "source": "DuckDuckGo API Discovery",
                                    "company_name": text[:60],
                                    "city": location,
                                }
            except Exception as e:
                print(f"[Discovery Warning] DuckDuckGo API query failed: {e}")

        # Return unique candidate results discovered
        return list(candidates.values())

    def _extract_domain(self, url: str) -> str | None:
        try:
            clean = url.replace("http://", "").replace("https://", "").split("/")[0].split("?")[0].strip().lower()
            if clean.startswith("www."):
                clean = clean[4:]
            if "." in clean and len(clean) > 3:
                return clean
        except Exception:
            pass
        return None

    def _is_blocked_domain(self, domain: str) -> bool:
        blocked = {"wikipedia.org", "wiktionary.org", "facebook.com", "instagram.com", "linkedin.com", "x.com", "twitter.com", "youtube.com"}
        return any(domain.endswith(b) for b in blocked)
