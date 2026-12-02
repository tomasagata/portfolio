"""The Cloudflare Email Service client against a fake API, so no email is sent."""

import httpx
import pytest
from pydantic import SecretStr

from backend import mail
from backend.config import get_settings


@pytest.fixture
def api(monkeypatch):
    """Answer the send API with `status` and `reply`, and record the request."""
    settings = get_settings()
    monkeypatch.setattr(settings, "cloudflare_account_id", "acct")
    monkeypatch.setattr(settings, "cloudflare_email_token", SecretStr("tok"))
    state = {"status": 200, "reply": {"success": True, "errors": []}, "request": None}

    def fake_post(url, json, headers, timeout):
        state["request"] = (url, json, headers)
        return httpx.Response(state["status"], json=state["reply"])

    monkeypatch.setattr(mail.httpx, "post", fake_post)
    return state


def test_sends_plain_text_to_the_contact_address(api):
    mail.send_email("Subject", "Body", reply_to="jane@example.com")
    url, body, headers = api["request"]
    settings = get_settings()
    assert url == "https://api.cloudflare.com/client/v4/accounts/acct/email/sending/send"
    assert headers == {"Authorization": "Bearer tok"}
    assert body == {
        "to": settings.contact_to,
        "from": {"address": settings.contact_from, "name": settings.contact_from_name},
        "reply_to": "jane@example.com",
        "subject": "Subject",
        "text": "Body",
    }


def test_a_refused_email_raises(api):
    api["status"] = 403
    api["reply"] = {"success": False, "errors": [{"code": 10204, "message": "not configured"}]}
    with pytest.raises(mail.MailError):
        mail.send_email("Subject", "Body", reply_to="jane@example.com")


def test_missing_credentials_raise(monkeypatch):
    monkeypatch.setattr(get_settings(), "cloudflare_email_token", SecretStr(""))
    with pytest.raises(mail.MailError):
        mail.send_email("Subject", "Body", reply_to="jane@example.com")
