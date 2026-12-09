import logging
import smtplib
from email.message import EmailMessage

import anyio

from app.core.config import get_settings
from app.core.errors import AppError

log = logging.getLogger("offbait.mail")


def _send_sync(message: EmailMessage) -> None:
    settings = get_settings()
    with smtplib.SMTP(settings.smtp_host, settings.smtp_port, timeout=10) as smtp:
        smtp.starttls()
        if settings.smtp_user and settings.smtp_password:
            smtp.login(settings.smtp_user, settings.smtp_password.get_secret_value())
        smtp.send_message(message)


async def send_email(to: str, subject: str, body: str) -> bool:
    """Returns True if really sent. In development without SMTP the mail is printed to the log."""
    settings = get_settings()
    if not settings.smtp_host:
        if settings.environment != "production":
            log.warning("DEV MAIL (not sent) to=%s subject=%s\n%s", to, subject, body)
            return False
        raise AppError("EMAIL_NOT_CONFIGURED", "We couldn't send the email.",
                       "The store's email service isn't set up yet.",
                       "Please try later, or continue as a guest.", 503)
    message = EmailMessage()
    message["From"] = settings.mail_from or settings.smtp_user
    message["To"] = to
    message["Subject"] = subject
    message.set_content(body)
    try:
        await anyio.to_thread.run_sync(_send_sync, message)
    except (smtplib.SMTPException, OSError) as exc:
        log.error("email failed: %s", exc)
        raise AppError("EMAIL_FAILED", "We couldn't send the email.",
                       "The email service didn't accept the message.",
                       "Check the address and try again in a minute.", 502) from exc
    return True
