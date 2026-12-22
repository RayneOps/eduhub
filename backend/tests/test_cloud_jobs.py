from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock
from fastapi import FastAPI
from fastapi.testclient import TestClient
import pytest
from app.api.routes import cloud_jobs as jobs

app = FastAPI()
app.include_router(jobs.router, prefix="/api")
client = TestClient(app)
secret = "a" * 40

@pytest.fixture
def db(monkeypatch):
    db = MagicMock()
    monkeypatch.setattr(jobs, "get_settings", lambda: SimpleNamespace(cron_secret=secret, gemini_configured=True))
    monkeypatch.setattr(jobs, "get_db", AsyncMock(return_value=db))
    db.rpc.return_value.execute = AsyncMock(return_value=SimpleNamespace(data=True))
    q = db.table.return_value
    for method in "eq update lt select neq or_ order limit".split():
        getattr(q, method).return_value = q
    q.execute = AsyncMock(return_value=SimpleNamespace(data=[{"id":"pilot","max_pages":99}]))
    monkeypatch.setattr(jobs, "crawl_source", AsyncMock(return_value={"status":"success"}))
    monkeypatch.setattr(jobs, "process_pending_pages", AsyncMock(return_value={"pages":2}))
    return db

def post(token=secret):
    return client.post("/api/internal/crawl", headers={"Authorization":"Bearer " + token})

def test_secret(db):
    assert post("wrong").status_code == 403
    jobs.get_db.assert_not_awaited()

def test_lease(db):
    db.rpc.return_value.execute.return_value.data=False
    assert post().json()["status"]=="leased"
    jobs.crawl_source.assert_not_awaited()

def test_due_source(db):
    assert post().json()["crawl"]=="success"
    jobs.crawl_source.assert_awaited_once_with({"id":"pilot","max_pages":3})
    jobs.process_pending_pages.assert_awaited_once_with(limit=2)
    db.table.return_value.eq.assert_any_call("enabled",True)

def test_empty(db):
    db.table.return_value.execute.return_value.data=[]
    assert post().json()["crawl"]=="idle"
    jobs.crawl_source.assert_not_awaited()
    jobs.process_pending_pages.assert_awaited_once()
