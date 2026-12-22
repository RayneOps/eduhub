"""Bounded, authenticated Cloudflare Cron endpoint for the free cloud pilot."""
import asyncio
import hmac
from datetime import datetime, timedelta, timezone
from uuid import uuid4

from fastapi import APIRouter, Header, HTTPException

from app.config import get_settings
from app.crawlers.manager import crawl_source
from app.db import get_db
from app.processing.pipeline import process_pending_pages

router = APIRouter()


@router.post("/internal/crawl", include_in_schema=False)
async def tick(authorization: str = Header(default="")):
    settings = get_settings()
    secret = settings.cron_secret
    if len(secret) < 32 or not hmac.compare_digest(authorization.encode(), ("Bearer " + secret).encode()):
        raise HTTPException(403, "Forbidden")
    db = await get_db()
    # Different holder for every invocation, including redeliveries to the same process.
    lease = await db.rpc("acquire_worker_lease", {
        "lease_name": "eduhub:cloud-crawl", "holder": str(uuid4()), "ttl_seconds": 900,
    }).execute()
    if not lease.data:
        return {"status": "leased"}

    now = datetime.now(timezone.utc)
    # A sleeping container can be restarted during a crawl.
    await db.table("sources").update({"status": "error", "last_error": "Interrupted crawl"}) \
        .eq("status", "running").lt("updated_at", (now - timedelta(hours=1)).isoformat()).execute()
    rows = (await db.table("sources").select("*").eq("enabled", True)
            .eq("crawler_type", "beautifulsoup").eq("requires_js", False)
            .neq("status", "running").or_(f"next_crawl.is.null,next_crawl.lte.{now.isoformat()}")
            .order("next_crawl", nullsfirst=True).order("id").limit(1).execute()).data
    status = "idle"
    if rows:
        source = rows[0]
        try:
            result = await asyncio.wait_for(crawl_source({**source, "max_pages": min(3, source["max_pages"])}), 65)
            status = result["status"]
        except Exception as exc:
            status = "failed"
            await db.table("sources").update({
                "status": "error", "last_error": type(exc).__name__,
                "next_crawl": (now + timedelta(hours=6)).isoformat()
            }).eq("id", source["id"]).execute()
    pages = await process_pending_pages(limit=2) if settings.gemini_configured else {}
    return {"status": "ok", "crawl": status, "pages": pages}
