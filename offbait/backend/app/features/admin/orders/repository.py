from sqlalchemy import func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.catalog.models import Variant
from app.features.orders.models import Order

PAGE_SIZE = 20


async def page(db: AsyncSession, status: str, q: str, number: int) -> tuple[list[Order], int]:
    conditions = []
    if status != "all":
        conditions.append(Order.fulfillment_status == status)
    if q:
        conditions.append(or_(*(column.icontains(q, autoescape=True)
                                for column in (Order.number, Order.full_name, Order.phone, Order.email))))
    total = await db.scalar(select(func.count(Order.id)).where(*conditions))
    query = (select(Order).where(*conditions).order_by(Order.id.desc())
             .offset((number - 1) * PAGE_SIZE).limit(PAGE_SIZE))
    return list(await db.scalars(query)), total


async def by_number(db: AsyncSession, number: str) -> Order | None:
    return await db.scalar(select(Order).where(Order.number == number)
                           .execution_options(populate_existing=True))


async def change_if_open(db: AsyncSession, order_id: int, **values) -> bool:
    """Atomic: nothing can change a cancelled order, and it can only be cancelled once."""
    result = await db.execute(update(Order).where(Order.id == order_id, Order.fulfillment_status != "cancelled")
                              .values(**values))
    return result.rowcount == 1


async def return_stock(db: AsyncSession, variant_id: int, quantity: int) -> None:
    await db.execute(update(Variant).where(Variant.id == variant_id, Variant.stock.is_not(None))
                     .values(stock=Variant.stock + quantity))
