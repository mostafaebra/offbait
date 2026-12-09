"""Everything the admin can do with products, colours, sizes and photos."""
import asyncio
import base64
import binascii
import re
import secrets
import unicodedata

from sqlalchemy.ext.asyncio import AsyncSession

from app.core import storage
from app.core.errors import AppError
from app.core.images import web_versions
from app.features.admin.products import repository as repo
from app.features.admin.products.schemas import MAX_IMAGE_BYTES, ColorIn, ImageUploadIn, ProductIn
from app.features.catalog.models import Colorway, Product, Variant
from app.features.catalog.service import money

SIZE_ORDER = ["XS", "S", "M", "L", "XL", "XXL", "3XL"]


def _not_found(what: str) -> AppError:
    return AppError("NOT_FOUND", f"We couldn't find that {what}.",
                    "It may have been deleted, maybe from another tab.", "Refresh the page.", 404)


def slugify(text: str, fallback: str) -> str:
    ascii_text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode().lower()
    return re.sub(r"[^a-z0-9]+", "-", ascii_text).strip("-")[:50] or fallback


def _status_note(product: Product) -> str:
    if not product.is_published:
        return "Hidden. Press Publish when it's ready."
    if not any(c.is_complete for c in product.colorways):
        return "Published but not visible: it needs a color with a front photo."
    if product.price is None:
        return "Live, but nobody can buy it until you set a price."
    return "Live on the store."


def _summary(product: Product) -> dict:
    variants = [v for c in product.colorways for v in c.variants]
    tracked = [v.stock for v in variants if v.stock is not None]
    return {
        "id": product.id, "slug": product.slug, "name": product.name, "category": product.category,
        "price": money(product.price), "is_published": product.is_published,
        "is_live": product.is_published and any(c.is_complete for c in product.colorways),
        "status_note": _status_note(product),
        "image": next((c.image_front for c in product.colorways if c.image_front), ""),
        "color_count": len(product.colorways),
        "stock_total": sum(tracked) if tracked else None,
        "sold_out_sizes": sum(1 for v in variants if v.stock == 0),
    }


def serialize(product: Product) -> dict:
    return {
        **_summary(product),
        "description": product.description, "details": product.details, "size_fit": product.size_fit,
        "care": product.care, "size_chart": product.size_chart or {},
        "colors": [{
            "id": c.id, "color_name": c.color_name, "color_hex": c.color_hex, "is_new": c.is_new,
            "image_front": c.image_front, "image_back": c.image_back,
            "sizes": [{"size": v.size, "stock": v.stock} for v in c.variants],
        } for c in product.colorways],
    }


async def list_products(db: AsyncSession) -> dict:
    products = await repo.all_products(db)
    return {"products": [_summary(p) for p in products],
            "categories": sorted({p.category for p in products})}


async def _load(db: AsyncSession, product_id: int) -> Product:
    product = await repo.product(db, product_id)
    if product is None:
        raise _not_found("product")
    return product


async def get_product(db: AsyncSession, product_id: int) -> dict:
    return serialize(await _load(db, product_id))


async def _new_slug(db: AsyncSession, name: str) -> str:
    base = slugify(name, "product")
    slug, number = base, 1
    while await repo.product_slug_taken(db, slug):
        number += 1
        slug = f"{base}-{number}" if number < 20 else f"{base}-{secrets.token_hex(3)}"
    return slug


async def save_product(db: AsyncSession, data: ProductIn) -> dict:
    if data.id:
        product = await _load(db, data.id)
        if product.is_published and data.price is None:
            raise AppError("PRICE_REQUIRED", "A published product needs a price.",
                           "Customers can see this product, so it can't be left without one.",
                           "Enter a price, or hide the product first.", 422,
                           {"price": "Enter a price."})
    else:
        # New products start hidden, so a half-finished one never shows on the store.
        product = Product(slug=await _new_slug(db, data.name), is_published=False)
        db.add(product)

    product.name, product.category = data.name, data.category
    product.price, product.description = data.price, data.description
    product.details, product.size_fit, product.care = data.details, data.size_fit, data.care
    chart = {size: {k: float(v) for k, v in row if v is not None} for size, row in data.size_chart.items()}
    product.size_chart = {size: row for size, row in chart.items() if row} or None
    await db.commit()
    return await get_product(db, product.id)


async def set_published(db: AsyncSession, product_id: int, published: bool) -> dict:
    product = await _load(db, product_id)
    if published:
        if product.price is None:
            raise AppError("CANNOT_PUBLISH", "This product can't be published yet.",
                           "It has no price.", "Add a price, save, then publish.", 422)
        if not any(c.is_complete for c in product.colorways):
            raise AppError("CANNOT_PUBLISH", "This product can't be published yet.",
                           "It has no color with a front photo and at least one size.",
                           "Add a color and upload its front photo.", 422)
    product.is_published = published
    await db.commit()
    return serialize(product)


async def _clean_up(db: AsyncSession, images: list[str]) -> None:
    for base in set(filter(None, images)):
        if not await repo.image_in_use(db, base):
            await asyncio.to_thread(storage.delete, base)


async def delete_product(db: AsyncSession, product_id: int) -> None:
    product = await _load(db, product_id)
    images = [image for c in product.colorways for image in (c.image_front, c.image_back)]
    await db.delete(product)
    await db.commit()
    await _clean_up(db, images)


def _size_position(size: str, index: int) -> int:
    return SIZE_ORDER.index(size) if size in SIZE_ORDER else 100 + index


async def save_color(db: AsyncSession, data: ColorIn) -> dict:
    product = await _load(db, data.product_id)
    # Look things up first: a query after adding an unfinished color would try to save it.
    taken = await repo.color_slugs(db, product.id, data.id)
    base = slugify(data.color_name, "color")
    slug, number = base, 1
    while slug in taken:
        number += 1
        slug = f"{base}-{number}"

    if data.id:
        color = next((c for c in product.colorways if c.id == data.id), None)
        if color is None:
            raise _not_found("color")
    else:
        if len(product.colorways) >= 20:
            raise AppError("TOO_MANY_COLORS", "This product is full.",
                           "A product can have up to 20 colors.", "Delete one first.", 422)
        color = Colorway(image_front="", image_back="", position=await repo.next_position(db), variants=[])
        product.colorways.append(color)
    color.slug, color.color_name = slug, data.color_name
    color.color_hex, color.is_new = data.color_hex.upper(), data.is_new

    existing = {v.size: v for v in color.variants}
    wanted = {s.size for s in data.sizes}
    changes = []
    for index, item in enumerate(data.sizes):
        variant = existing.get(item.size)
        if variant is None:
            color.variants.append(Variant(size=item.size, stock=item.stock,
                                          position=_size_position(item.size, index)))
            continue
        variant.position = _size_position(item.size, index)
        if item.stock != item.was:  # the admin edited this number
            changes.append((variant.id, item))
    for variant_id, item in sorted(changes, key=lambda change: change[0]):  # same lock order as orders
        if not await repo.change_stock(db, variant_id, item.was, item.stock):
            await db.rollback()
            raise AppError("STOCK_CHANGED", "The stock changed while you were editing.",
                           f"Size {item.size} is no longer {item.was}; an order probably came in.",
                           "Reload the page to see the new numbers, then edit again.", 409)
    removed = [v for size, v in existing.items() if size not in wanted]
    for variant in removed:
        color.variants.remove(variant)  # delete-orphan: removed from the database too
    await db.commit()
    return await get_product(db, product.id)


async def delete_color(db: AsyncSession, color_id: int) -> dict:
    color = await repo.colorway(db, color_id)
    if color is None:
        raise _not_found("color")
    product_id, images = color.product_id, [color.image_front, color.image_back]
    await db.delete(color)
    await db.commit()
    await _clean_up(db, images)
    return await get_product(db, product_id)


def _decode(data: str) -> bytes:
    try:
        raw = base64.b64decode(data, validate=True)
    except binascii.Error:
        raise AppError("IMAGE_REJECTED", "We couldn't use that image.", "The upload arrived damaged.",
                       "Choose the photo again.", 422) from None
    if len(raw) > MAX_IMAGE_BYTES:
        raise AppError("IMAGE_REJECTED", "We couldn't use that image.", "It's larger than 6 MB.",
                       "Upload a smaller photo.", 422)
    return raw


async def upload_image(db: AsyncSession, data: ImageUploadIn) -> dict:
    color = await repo.colorway(db, data.color_id)
    if color is None:
        raise _not_found("color")
    versions = await asyncio.to_thread(web_versions, _decode(data.data))
    base = await asyncio.to_thread(storage.save, versions)
    field = f"image_{data.view}"
    old = getattr(color, field)
    try:
        setattr(color, field, base)
        await db.commit()
    except Exception:
        await asyncio.to_thread(storage.delete, base)
        raise
    await _clean_up(db, [old])
    return await get_product(db, color.product_id)


async def delete_image(db: AsyncSession, color_id: int, view: str) -> dict:
    color = await repo.colorway(db, color_id)
    if color is None:
        raise _not_found("color")
    old = getattr(color, f"image_{view}")
    setattr(color, f"image_{view}", "")
    await db.commit()
    await _clean_up(db, [old])
    return await get_product(db, color.product_id)
