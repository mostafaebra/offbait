from sqlalchemy import delete, exists, func, or_, select, update
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.features.catalog.models import Colorway, Product, Variant
from app.features.orders.models import OrderItem

FULL = selectinload(Product.colorways).selectinload(Colorway.variants)


async def all_products(db: AsyncSession) -> list[Product]:
    query = select(Product).options(FULL).order_by(Product.created_at.desc(), Product.id.desc())
    return list(await db.scalars(query))


async def product(db: AsyncSession, product_id: int) -> Product | None:
    query = select(Product).where(Product.id == product_id).options(FULL)
    return await db.scalar(query.execution_options(populate_existing=True))


async def colorway(db: AsyncSession, color_id: int) -> Colorway | None:
    query = select(Colorway).where(Colorway.id == color_id).options(selectinload(Colorway.variants))
    return await db.scalar(query)


async def product_slug_taken(db: AsyncSession, slug: str) -> bool:
    return await db.scalar(select(exists().where(Product.slug == slug)))


async def color_slugs(db: AsyncSession, product_id: int, except_id: int | None) -> set[str]:
    query = select(Colorway.slug).where(Colorway.product_id == product_id)
    if except_id:
        query = query.where(Colorway.id != except_id)
    return set(await db.scalars(query))


async def next_position(db: AsyncSession) -> int:
    return (await db.scalar(select(func.max(Colorway.position))) or 0) + 1


async def change_stock(db: AsyncSession, variant_id: int, was: int | None, new: int | None) -> bool:
    """Only writes if nothing (an order, another tab) changed the stock in the meantime."""
    unchanged = Variant.stock.is_(None) if was is None else Variant.stock == was
    result = await db.execute(update(Variant).where(Variant.id == variant_id, unchanged).values(stock=new))
    return result.rowcount == 1


async def delete_variants(db: AsyncSession, ids: list[int]) -> None:
    if ids:
        await db.execute(delete(Variant).where(Variant.id.in_(ids)))


async def image_in_use(db: AsyncSession, base: str) -> bool:
    """Old orders keep showing the photo that was bought, so those files must stay."""
    in_colors = await db.scalar(select(exists().where(or_(Colorway.image_front == base,
                                                          Colorway.image_back == base))))
    return in_colors or await db.scalar(select(exists().where(OrderItem.image == base)))
