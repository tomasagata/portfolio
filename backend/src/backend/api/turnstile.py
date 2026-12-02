"""Cloudflare Turnstile: the browser gets a token from the widget and sends it in the
X-Turnstile-Token header; the server confirms it with Cloudflare before doing anything else.

Tokens are single-use and expire after 5 minutes. Each form renders the widget with its own
`action`, and the check requires it, so a token from one form can't be spent on the other.
https://developers.cloudflare.com/turnstile/get-started/server-side-validation/
"""

from collections.abc import Callable

import httpx
from fastapi import Header, HTTPException, Request

from backend.config import get_settings

SITEVERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify"
HEADER = "X-Turnstile-Token"

NOT_HUMAN = "Couldn't verify you're human. Refresh the page and try again."
UNAVAILABLE = "Human verification is unavailable right now. Try again in a minute."


def verify_token(token: str, action: str, remote_ip: str | None) -> bool:
    """True when Cloudflare confirms the token was issued for this action and not used before.

    Raises HTTPException(503) when Cloudflare can't be asked (or the secret is missing): failing
    closed, so a misconfigured server never lets requests through unchecked."""
    secret = get_settings().turnstile_secret_key.get_secret_value()
    if not secret:
        raise HTTPException(status_code=503, detail=UNAVAILABLE)
    data = {"secret": secret, "response": token}
    if remote_ip:
        data["remoteip"] = remote_ip
    try:
        response = httpx.post(SITEVERIFY_URL, data=data, timeout=5)
        response.raise_for_status()
        result = response.json()
    except (httpx.HTTPError, ValueError) as e:
        raise HTTPException(status_code=503, detail=UNAVAILABLE) from e
    if result.get("success") is not True:
        return False
    # Cloudflare's test secrets (local dev) pass every token and report no action; they're marked
    # in the metadata. Real secrets always report the action the widget was rendered with.
    if (result.get("metadata") or {}).get("result_with_testing_key") is True:
        return True
    return result.get("action") == action


def require_turnstile(action: str) -> Callable[..., None]:
    """FastAPI dependency: reject the request (403) unless it carries a valid token for `action`."""

    def dependency(
        request: Request,
        token: str | None = Header(default=None, alias=HEADER),
    ) -> None:
        # Tokens are at most 2048 characters; skip the round trip for anything clearly bogus.
        if not token or len(token) > 2048:
            raise HTTPException(status_code=403, detail=NOT_HUMAN)
        remote_ip = request.client.host if request.client else None
        if not verify_token(token, action, remote_ip):
            raise HTTPException(status_code=403, detail=NOT_HUMAN)

    return dependency
