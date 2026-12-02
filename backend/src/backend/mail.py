"""Sending email through Cloudflare Email Service's REST API.

The sender domain must be onboarded for Email Sending on the same account as the token, and on the
Workers Free plan the recipient must be a verified destination address.
https://developers.cloudflare.com/email-service/api/send-emails/rest-api/
"""

import httpx

from backend.config import get_settings

SEND_URL = "https://api.cloudflare.com/client/v4/accounts/{account_id}/email/sending/send"


class MailError(Exception):
    """The email wasn't sent: not configured, Cloudflare unreachable, or the API refused it."""


def send_email(subject: str, text: str, reply_to: str) -> None:
    """Send a plain-text email to contact_to, with replies going to `reply_to`."""
    settings = get_settings()
    token = settings.cloudflare_email_token.get_secret_value()
    if not settings.cloudflare_account_id or not token:
        raise MailError("Cloudflare Email Service is not configured")
    body = {
        "to": settings.contact_to,
        "from": {"address": settings.contact_from, "name": settings.contact_from_name},
        "reply_to": reply_to,
        "subject": subject,
        "text": text,
    }
    try:
        response = httpx.post(
            SEND_URL.format(account_id=settings.cloudflare_account_id),
            json=body,
            headers={"Authorization": f"Bearer {token}"},
            timeout=10,
        )
        result = response.json()
    except (httpx.HTTPError, ValueError) as e:
        raise MailError(f"Cloudflare Email Service unreachable: {e}") from e
    if not response.is_success or result.get("success") is not True:
        raise MailError(f"Cloudflare Email Service refused the email: {result.get('errors')}")
