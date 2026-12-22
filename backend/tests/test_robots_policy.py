"""No outbound requests. Treat ambiguous instructions as a temporary skip."""
import asyncio

import httpx
import pytest

from app.crawlers import fetcher


@pytest.mark.parametrize("status,body,allowed", [
    (200, "User-agent: *\nDisallow: /", False),
    (200, "User-agent: *\nAllow: /", True),
    (404, "", True),
    (410, "", True),
    (503, "", False),
    (403, "", False),
    (200, "<html>verification</html>", False),
    (301, "", False),
])
def test_robots_policy(monkeypatch, status, body, allowed):
    monkeypatch.setattr(fetcher, "_robots_cache", {})

    async def run():
        transport = httpx.MockTransport(lambda req: httpx.Response(status, text=body))
        async with httpx.AsyncClient(transport=transport) as client:
            assert await fetcher.robots_allows("https://example.org/listings", client) is allowed

    asyncio.run(run())
