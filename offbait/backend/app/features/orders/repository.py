from datetime import datetime

from sqlalchemy import func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.auth.models import User
from app.features.catalog.models import Variant
from app.features.orders.models import Order


async def by_idempotency_key(db: AsyncSession, key: str) -> Order | None:
    return await db.scalar(select(Order).where(Order.idempotency_key == key))


async def count_from_ip(db: AsyncSession, ip: str, since: datetime) -> int:
    return await db.scalar(select(func.count(Order.id)).where(Order.ip == ip, Order.created_at >= since))


async def take_stock(db: AsyncSession, variant_id: int, quantity: int) -> bool:
    """Atomic decrement: two buyers can never both get the last piece."""
    result = await db.execute(update(Variant).where(Variant.id == variant_id, Variant.stock >= quantity)
                              .values(stock=Variant.stock - quantity))
    return result.rowcount == 1


def _owned_by(user: User):
    # The email was proven with a sign-in code, so guest orders for it belong to this customer too.
    return or_(Order.user_id == user.id, Order.email == user.email)


async def for_user(db: AsyncSession, user: User, limit: int = 50) -> list[Order]:
    query = select(Order).where(_owned_by(user)).order_by(Order.id.desc()).limit(limit)
    return list(await db.scalars(query))


async def one_for_user(db: AsyncSession, user: User, number: str) -> Order | None:
    return await db.scalar(select(Order).where(Order.number == number, _owned_by(user)))
