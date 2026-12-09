import logging
from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import utcnow
from app.core.errors import AppError
from app.core.mailer import send_email
from app.features.contact import repository as repo
from app.features.contact.models import ContactMessage
from app.features.contact.schemas import ContactIn

log = logging.getLogger("offbait.contact")
PER_IP_PER_HOUR = 5


async def send_message(db: AsyncSession, data: ContactIn, ip: str) -> None:
    if await repo.count_from_ip(db, ip, utcnow() - timedelta(hours=1)) >= PER_IP_PER_HOUR:
        raise AppError("TOO_MANY_MESSAGES", "You've sent several messages already.",
                       "We limit messages per hour to block spam.", "Try again later.", 429)
    db.add(ContactMessage(**data.model_dump(), ip=ip))
    await db.commit()
    support = get_settings().support_email
    if support:
        try:
            await send_email(support, f"[Contact] {' '.join(data.subject.split())}",
                             f"From: {data.full_name} <{data.email}>\n\n{data.message}")
        except AppError:
            log.warning("contact message saved but not forwarded by email")
