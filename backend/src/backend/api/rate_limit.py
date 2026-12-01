"""A per-IP limit on fit checks, so a public endpoint can't use up the free-tier quota.

It lives in memory: it resets on restart and isn't shared between processes. That's enough for
one small server; with several, move it to Postgres or Redis. Behind a proxy, the client IP
comes from X-Forwarded-For, so the server must be started with --proxy-headers.
"""

import math
import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from backend.config import get_settings

WINDOW_SECONDS = 3600
_requests: dict[str, deque[float]] = defaultdict(deque)


def limit_fit_checks(request: Request) -> None:
    """FastAPI dependency: allow fit_checks_per_hour requests per IP in any rolling hour."""
    ip = request.client.host if request.client else "unknown"
    now = time.monotonic()
    recent = _requests[ip]
    while recent and recent[0] <= now - WINDOW_SECONDS:
        recent.popleft()
    if len(recent) >= get_settings().fit_checks_per_hour:
        retry_after = math.ceil(recent[0] + WINDOW_SECONDS - now)
        raise HTTPException(
            status_code=429,
            detail="Too many fit checks from this address. Try again later.",
            headers={"Retry-After": str(retry_after)},
        )
    recent.append(now)


def reset() -> None:
    """Forget every request (for tests)."""
    _requests.clear()
