from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.account.models import Address


async def addresses(db: AsyncSession, user_id: int) -> list[Address]:
    query = select(Address).where(Address.user_id == user_id).order_by(Address.is_default.desc(), Address.id)
    return list(await db.scalars(query))


async def address(db: AsyncSession, user_id: int, address_id: int) -> Address | None:
    # Filtering by owner here is what stops one customer from editing another's address.
    return await db.scalar(select(Address).where(Address.id == address_id, Address.user_id == user_id))


async def clear_default(db: AsyncSession, user_id: int) -> None:
    await db.execute(update(Address).where(Address.user_id == user_id).values(is_default=False))
