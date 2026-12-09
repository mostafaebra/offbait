from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.contact.models import ContactMessage

PAGE_SIZE = 20


async def list_messages(db: AsyncSession, page: int) -> dict:
    total = await db.scalar(select(func.count(ContactMessage.id)))
    rows = await db.scalars(select(ContactMessage).order_by(ContactMessage.id.desc())
                            .offset((page - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    return {
        "total": total, "page": page, "page_size": PAGE_SIZE,
        "messages": [{
            "id": m.id, "full_name": m.full_name, "email": m.email, "subject": m.subject,
            "message": m.message, "created_at": m.created_at.isoformat() + "Z",
        } for m in rows],
    }
