"""The Turnstile check against a fake Siteverify, so no request leaves the machine."""

import httpx
import pytest
from fastapi import HTTPException
from pydantic import SecretStr

from backend.api import turnstile
from backend.config import get_settings


@pytest.fixture
def siteverify(monkeypatch):
    """Answer Siteverify with `reply` (a dict, or an exception to raise) and record the form."""
    monkeypatch.setattr(get_settings(), "turnstile_secret_key", SecretStr("test-secret"))
    state = {"reply": {"success": True, "action": "fit"}, "sent": None}

    def fake_post(url, data, timeout):
        assert url == turnstile.SITEVERIFY_URL
        state["sent"] = data
        if isinstance(state["reply"], Exception):
            raise state["reply"]
        return httpx.Response(200, json=state["reply"], request=httpx.Request("POST", url))

    monkeypatch.setattr(turnstile.httpx, "post", fake_post)
    return state


def test_a_valid_token_for_the_action_passes(siteverify):
    assert turnstile.verify_token("t", "fit", "203.0.113.7")
    assert siteverify["sent"] == {
        "secret": "test-secret",
        "response": "t",
        "remoteip": "203.0.113.7",
    }


def test_a_failed_token_is_rejected(siteverify):
    siteverify["reply"] = {"success": False, "error-codes": ["invalid-input-response"]}
    assert not turnstile.verify_token("t", "fit", None)


def test_a_token_from_another_form_is_rejected(siteverify):
    siteverify["reply"] = {"success": True, "action": "contact"}
    assert not turnstile.verify_token("t", "fit", None)


def test_test_keys_pass_without_an_action(siteverify):
    # What Siteverify answers for Cloudflare's always-pass test secret.
    siteverify["reply"] = {"success": True, "metadata": {"result_with_testing_key": True}}
    assert turnstile.verify_token("t", "fit", None)


def test_unreachable_cloudflare_is_a_503(siteverify):
    siteverify["reply"] = httpx.ConnectError("down")
    with pytest.raises(HTTPException) as e:
        turnstile.verify_token("t", "fit", None)
    assert e.value.status_code == 503


def test_a_missing_secret_fails_closed(monkeypatch):
    monkeypatch.setattr(get_settings(), "turnstile_secret_key", SecretStr(""))
    with pytest.raises(HTTPException) as e:
        turnstile.verify_token("t", "fit", None)
    assert e.value.status_code == 503
