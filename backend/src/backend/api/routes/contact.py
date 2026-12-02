import logging
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException, Request
from pydantic import BaseModel, EmailStr, Field

from backend.api.rate_limit import limit_contact_global, limit_contact_per_ip
from backend.api.turnstile import require_turnstile
from backend.config import get_settings
from backend.mail import MailError, send_email

router = APIRouter()
log = logging.getLogger(__name__)

TOPICS = {"role": "Role opportunity", "freelance": "Freelance", "other": "Something else"}


class ContactRequest(BaseModel):
    topic: Literal["role", "freelance", "other"]
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    company: str = Field(default="", max_length=100)
    message: str = Field(min_length=1, max_length=5000)
    # Share slug of the fit report attached to the message, if any.
    report_slug: str | None = Field(default=None, pattern=r"^[A-Za-z0-9_-]{1,16}$")


class ContactResponse(BaseModel):
    status: Literal["sent"]


def one_line(value: str) -> str:
    """Visitor text that goes in the subject: no line breaks, extra spaces trimmed."""
    return " ".join(value.split())


def compose(body: ContactRequest) -> tuple[str, str]:
    """The subject and plain-text body of the email."""
    who = one_line(body.name)
    company = one_line(body.company)
    subject = f"[{TOPICS[body.topic]}] {who}" + (f" ({company})" if company else "")
    lines = [
        f"Topic: {TOPICS[body.topic]}",
        f"Name: {who}",
        f"Email: {body.email}",
        f"Company: {company or '-'}",
    ]
    if body.report_slug:
        lines.append(f"Fit report: {get_settings().site_url.rstrip('/')}/r/{body.report_slug}")
    lines += ["", body.message.strip()]
    return subject, "\n".join(lines) + "\n"


@router.post("/contact", dependencies=[Depends(require_turnstile("contact"))])
def send_contact_message(body: ContactRequest, request: Request) -> ContactResponse:
    """Email a contact form message to contact_to, with replies going to the visitor."""
    # The limits run here rather than as dependencies, which FastAPI runs before validating the
    # body: only valid messages that passed Turnstile count. The global limit goes last, so one
    # address hitting its own limit can't fill the shared one.
    limit_contact_per_ip(request)
    limit_contact_global()
    subject, text = compose(body)
    try:
        send_email(subject, text, reply_to=str(body.email))
    except MailError as e:
        log.error("Contact message not sent: %s", e)
        raise HTTPException(
            status_code=503, detail="The message couldn't be sent. Try again, or send an email."
        ) from e
    return ContactResponse(status="sent")
