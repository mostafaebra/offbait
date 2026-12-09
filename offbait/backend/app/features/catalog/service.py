from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.errors import AppError
from app.features.catalog import repository as repo
from app.features.catalog.models import Colorway
from app.features.catalog.schemas import ListIn


def money(value: Decimal | None) -> str | None:
    return None if value is None else f"{value:.2f}"


def _variants(colorway: Colorway) -> list[dict]:
    return [{"id": v.id, "size": v.size, "available": v.available} for v in colorway.variants]


def card(colorway: Colorway) -> dict:
    product = colorway.product
    return {
        "id": colorway.id, "product_slug": product.slug, "color_slug": colorway.slug,
        "name": product.name, "color_name": colorway.color_name, "price": money(product.price),
        "is_new": colorway.is_new, "image_front": colorway.image_front,
        "image_back": colorway.image_back,
        "sold_out": not any(v.available for v in colorway.variants),
        "colors": [{"slug": c.slug, "name": c.color_name, "hex": c.color_hex}
                   for c in product.colorways if c.is_complete],
    }


async def list_products(db: AsyncSession, filters: ListIn) -> dict:
    rows, total = await repo.list_colorways(db, filters)
    categories, colors, sizes = await repo.facets(db)
    return {
        "items": [card(c) for c in rows], "total": total, "page": filters.page,
        "currency": get_settings().currency,
        "facets": {
            "categories": [{"name": n, "count": c} for n, c in categories],
            "colors": [{"slug": s, "name": n, "hex": h, "count": c} for s, n, h, c in colors],
            "sizes": sizes,
        },
    }


async def product_detail(db: AsyncSession, slug: str) -> dict:
    product = await repo.product_by_slug(db, slug)
    colorways = [c for c in product.colorways if c.is_complete] if product else []
    if not colorways:
        raise AppError("PRODUCT_NOT_FOUND", "We couldn't find that product.",
                       "It may have been removed, or the link is wrong.",
                       "Browse the collection instead.", 404)
    return {
        "slug": product.slug, "name": product.name, "category": product.category,
        "description": product.description, "details": product.details,
        "size_fit": product.size_fit, "care": product.care, "size_chart": product.size_chart,
        "price": money(product.price), "currency": get_settings().currency,
        "colorways": [{
            "slug": c.slug, "name": c.color_name, "hex": c.color_hex, "is_new": c.is_new,
            "image_front": c.image_front, "image_back": c.image_back, "variants": _variants(c),
        } for c in colorways],
        "related": [card(c) for c in await repo.related_colorways(db, product.category)],
    }
