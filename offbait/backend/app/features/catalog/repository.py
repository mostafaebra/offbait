from sqlalchemy import exists, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import contains_eager, selectinload

from app.features.catalog.models import Colorway, Product, Variant
from app.features.catalog.schemas import ListIn

CARD_LOADS = (
    selectinload(Colorway.variants),
    contains_eager(Colorway.product).selectinload(Product.colorways).selectinload(Colorway.variants),
)
# What customers may see: published products, and only colors that have a front photo and sizes.
# (The SQL twin of `Colorway.is_complete`.)
VISIBLE = (
    Product.is_published.is_(True),
    Colorway.image_front != "",
    exists().where(Variant.colorway_id == Colorway.id).correlate(Colorway),
)


def _visible(query):
    return query.where(*VISIBLE)


def _filters(query, f: ListIn):
    query = _visible(query)
    if f.q:
        # autoescape keeps % and _ typed by the user from acting as wildcards.
        query = query.where(or_(*(column.icontains(f.q, autoescape=True)
                                  for column in (Product.name, Colorway.color_name, Product.category))))
    if f.categories:
        query = query.where(Product.category.in_(f.categories))
    if f.colors:
        query = query.where(Colorway.slug.in_(f.colors))
    if f.sizes:
        query = query.where(exists().where(
            Variant.colorway_id == Colorway.id, Variant.size.in_(f.sizes),
            or_(Variant.stock.is_(None), Variant.stock > 0)))
    if f.price_from is not None:
        query = query.where(Product.price >= f.price_from)
    if f.price_to is not None:
        query = query.where(Product.price <= f.price_to)
    return query


async def list_colorways(db: AsyncSession, f: ListIn) -> tuple[list[Colorway], int]:
    total = await db.scalar(_filters(select(func.count(Colorway.id)).join(Colorway.product), f))
    order = {
        # Newest drop first, and a product's colors stay together in their own order.
        "featured": (Product.created_at.desc(), Product.id.desc(), Colorway.position, Colorway.id),
        "newest": (Product.created_at.desc(), Colorway.id.desc()),
        "price-asc": (Product.price.is_(None), Product.price.asc(), Colorway.position),
        "price-desc": (Product.price.desc(), Colorway.position),
    }[f.sort]
    query = _filters(select(Colorway).join(Colorway.product), f).options(*CARD_LOADS).order_by(*order)
    rows = await db.scalars(query.offset((f.page - 1) * f.page_size).limit(f.page_size))
    return list(rows.unique()), total


async def facets(db: AsyncSession) -> tuple[list, list, list]:
    categories = await db.execute(_visible(select(Product.category, func.count(Colorway.id)).join(Colorway))
                                  .group_by(Product.category).order_by(Product.category))
    colors = await db.execute(
        _visible(select(Colorway.slug, func.min(Colorway.color_name), func.min(Colorway.color_hex),
                        func.count(Colorway.id)).join(Colorway.product))
        .group_by(Colorway.slug).order_by(func.min(Colorway.position)))
    sizes = await db.execute(
        _visible(select(Variant.size).join(Variant.colorway).join(Colorway.product))
        .group_by(Variant.size).order_by(func.min(Variant.position)))
    return list(categories), list(colors), [row[0] for row in sizes]


async def product_by_slug(db: AsyncSession, slug: str) -> Product | None:
    query = (select(Product).where(Product.slug == slug, Product.is_published.is_(True))
             .options(selectinload(Product.colorways).selectinload(Colorway.variants)))
    return await db.scalar(query)


async def related_colorways(db: AsyncSession, category: str, limit: int = 8) -> list[Colorway]:
    query = (_visible(select(Colorway).join(Colorway.product)).where(Product.category == category)
             .options(*CARD_LOADS)
             .order_by(Product.created_at.desc(), Colorway.position, Colorway.id).limit(limit))
    return list((await db.scalars(query)).unique())


async def variants_by_ids(db: AsyncSession, ids: list[int]) -> dict[int, Variant]:
    query = (select(Variant).join(Variant.colorway).join(Colorway.product)
             .where(Variant.id.in_(ids), Product.is_published.is_(True), Colorway.image_front != "")
             .options(selectinload(Variant.colorway).selectinload(Colorway.product)))
    return {v.id: v for v in await db.scalars(query)}
