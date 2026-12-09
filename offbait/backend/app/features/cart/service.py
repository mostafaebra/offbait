"""The browser only stores variant IDs and quantities. Every price is calculated here."""
from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.features.cart.schemas import CartItemIn
from app.features.catalog import repository as catalog_repo
from app.features.catalog.service import money

BLOCKERS = {
    "empty": ("Your cart is empty.", "There's nothing to order yet.", "Add a piece first."),
    "missing": ("Something in your cart is gone.", "An item is no longer sold.", "Review your cart."),
    "sold_out": ("An item is sold out.", "Someone got the last one.", "Remove it to continue."),
    "not_enough_stock": ("Not enough stock.", "We have fewer than you asked for.", "Lower the quantity."),
    "no_price": ("Checkout isn't open yet.", "A price hasn't been set for an item in your cart.",
                 "Please check back soon, or contact us."),
}


async def quote(db: AsyncSession, items: list[CartItemIn]) -> dict:
    wanted: dict[int, int] = {}
    for item in items:
        wanted[item.variant_id] = min(10, wanted.get(item.variant_id, 0) + item.quantity)
    variants = await catalog_repo.variants_by_ids(db, list(wanted)) if wanted else {}

    lines, problems, subtotal = [], [], Decimal("0")
    missing = [vid for vid in wanted if vid not in variants]
    for variant_id, quantity in wanted.items():
        variant = variants.get(variant_id)
        if variant is None:
            continue
        colorway, product = variant.colorway, variant.colorway.product
        problem = None
        if not variant.available:
            problem = "sold_out"
        elif variant.stock is not None and quantity > variant.stock:
            problem = "not_enough_stock"
        elif product.price is None:
            problem = "no_price"
        if problem:
            problems.append(problem)
        total = None if product.price is None else product.price * quantity
        subtotal += total or 0
        lines.append({
            "variant_id": variant.id, "product_slug": product.slug, "color_slug": colorway.slug,
            "name": product.name, "color_name": colorway.color_name, "size": variant.size,
            "image": colorway.image_front, "quantity": quantity, "stock": variant.stock,
            "unit_price": money(product.price), "line_total": money(total), "problem": problem,
        })

    settings = get_settings()
    priced = all(line["unit_price"] is not None for line in lines)
    blocker = "empty" if not lines and not missing else "missing" if missing else \
        problems[0] if problems else None
    return {
        "lines": lines, "missing_variant_ids": missing, "currency": settings.currency,
        "subtotal": money(subtotal) if priced else None,
        "shipping_fee": money(settings.shipping_fee),
        "total": money(subtotal + (settings.shipping_fee or 0)) if priced else None,
        "can_checkout": blocker is None,
        "blocker": dict(zip(("message", "reason", "action"), BLOCKERS[blocker])) if blocker else None,
    }
