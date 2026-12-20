"""Regression checks with a local fake auth provider, no real sessions."""
from types import SimpleNamespace
from unittest.mock import AsyncMock, MagicMock

import pytest
from fastapi import HTTPException

from app import auth


async def test_admin_revocation_is_observed_on_next_request(monkeypatch):
    db = MagicMock()
    db.auth.get_user = AsyncMock(return_value=SimpleNamespace(
        user=SimpleNamespace(id="fixture", email=None)
    ))
    lookup = db.table.return_value.select.return_value.eq.return_value.maybe_single.return_value
    lookup.execute = AsyncMock(side_effect=[
        SimpleNamespace(data={"role": "admin"}),
        SimpleNamespace(data={"role": "member"}),
    ])
    monkeypatch.setattr(auth, "get_db", AsyncMock(return_value=db))
    monkeypatch.setattr(auth, "_cache", {})
    admin = await auth.get_current_user("Bearer local-fixture")
    assert await auth.require_admin(admin) == admin
    member = await auth.get_current_user("Bearer local-fixture")
    with pytest.raises(HTTPException) as denied:
        await auth.require_admin(member)
    assert denied.value.status_code == 403
    assert lookup.execute.await_count == 2


async def test_missing_session_is_rejected():
    with pytest.raises(HTTPException) as denied:
        await auth.get_current_user(None)
    assert denied.value.status_code == 401
