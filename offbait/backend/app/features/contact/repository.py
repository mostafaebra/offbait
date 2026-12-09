from datetime import datetime

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.contact.models import ContactMessage


async def count_from_ip(db: AsyncSession, ip: str, since: datetime) -> int:
    return await db.scalar(select(func.count(ContactMessage.id))
                           .where(ContactMessage.ip == ip, ContactMessage.created_at >= since))
