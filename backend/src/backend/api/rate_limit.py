"""Rolling-window rate limits, so public endpoints can't use up model quota or send mail in bulk.

They live in memory: they reset on restart and aren't shared between processes. That's enough for
one small server; with several, move them to Postgres or Redis. Behind a proxy, the client IP
comes from X-Forwarded-For, so the server must be started with --proxy-headers.
"""

import math
import time
from collections import defaultdict, deque
from collections.abc import Callable

from fastapi import HTTPException, Request

from backend.config import get_settings


class SlidingWindowLimiter:
    """Allow `limit()` events per key in any rolling `window_seconds`."""

    def __init__(self, window_seconds: int, limit: Callable[[], int], detail: str) -> None:
        self.window_seconds = window_seconds
        self.limit = limit
        self.detail = detail
        self._events: dict[str, deque[float]] = defaultdict(deque)

    def check(self, key: str) -> None:
        """Count one event for `key`, or raise 429 (with Retry-After) if the window is full."""
        now = time.monotonic()
        recent = self._events[key]
        while recent and recent[0] <= now - self.window_seconds:
            recent.popleft()
        if len(recent) >= self.limit():
            retry_after = math.ceil(recent[0] + self.window_seconds - now)
            raise HTTPException(
                status_code=429, detail=self.detail, headers={"Retry-After": str(retry_after)}
            )
        recent.append(now)

    def reset(self) -> None:
        self._events.clear()


def _client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


_fit_checks = SlidingWindowLimiter(
    3600,
    lambda: get_settings().fit_checks_per_hour,
    "Too many fit checks from this address. Try again later.",
)
_contact_per_ip = SlidingWindowLimiter(
    3600,
    lambda: get_settings().contact_messages_per_ip_per_hour,
    "Too many messages from this address. Try again later.",
)
_contact_global = SlidingWindowLimiter(
    60,
    lambda: get_settings().contact_emails_per_minute,
    "The contact form is busy right now. Try again in a minute, or send an email instead.",
)


def limit_fit_checks(request: Request) -> None:
    """FastAPI dependency: fit_checks_per_hour requests per IP in any rolling hour."""
    _fit_checks.check(_client_ip(request))


def limit_contact_per_ip(request: Request) -> None:
    """contact_messages_per_ip_per_hour messages per IP in any rolling hour."""
    _contact_per_ip.check(_client_ip(request))


def limit_contact_global() -> None:
    """contact_emails_per_minute messages from everyone together: a hard cap
    on how much mail the form can send whatever the number of addresses it comes from."""
    _contact_global.check("all")


def reset() -> None:
    """Forget every request (for tests)."""
    for limiter in (_fit_checks, _contact_per_ip, _contact_global):
        limiter.reset()
