"""Adds the launch product from the design to a brand-new store. Safe to run repeatedly:
once an admin exists, the products are theirs and nothing is added again.

    python -m app.seed               # product without a price (checkout stays closed)
    python -m app.seed --price 450   # set or change its price (the admin panel can too)
"""
import argparse
import asyncio
from decimal import Decimal

from sqlalchemy import select

from app.core.database import SessionLocal, engine
from app.features.admin.auth.models import AdminUser
from app.features.auth import models as _auth  # noqa: F401  (registers tables)
from app.features.catalog.models import Colorway, Product, Variant

SLUG = "washed-long-sleeve-tee"
SIZES = ["XS", "S", "M", "L", "XL"]
COLORS = [("dusty-rose", "Dusty Rose", "#C4929A"), ("charcoal", "Charcoal", "#535150"),
          ("off-black", "Off Black", "#1F1D1C")]


def build_product() -> Product:
    product = Product(
        slug=SLUG, name="Washed Long Sleeve Tee", category="Long sleeve tees",
        description=("Oversized fit. Washed fabric. Subtle OFF BAIT fish logo on the upper back. "
                     "Made for the ones who never fit in."),
        details=["Oversized, boxy fit with dropped shoulders", "Washed finish",
                 "Embroidered OFF BAIT fish logo, upper back",
                 "[Fabric & weight — from your supplier spec]"],
        size_fit="[Size & fit notes]", care="[Care instructions]", is_published=True)
    for position, (slug, name, hex_code) in enumerate(COLORS):
        product.colorways.append(Colorway(
            slug=slug, color_name=name, color_hex=hex_code, is_new=True, position=position,
            image_front=f"/images/products/{slug}-front", image_back=f"/images/products/{slug}-back",
            variants=[Variant(size=s, position=i) for i, s in enumerate(SIZES)]))
    return product


async def seed_store(price: Decimal | None = None) -> None:
    async with SessionLocal() as db:
        product = await db.scalar(select(Product).where(Product.slug == SLUG))
        new_store = (await db.scalar(select(Product.id).limit(1)) is None
                     and await db.scalar(select(AdminUser.id).limit(1)) is None)
        if new_store:
            product = build_product()
            db.add(product)
        if price is not None and product is not None:
            product.price = price
        await db.commit()


async def main(price: Decimal | None) -> None:
    await seed_store(price)
    await engine.dispose()
    print("Seed complete.")


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--price", type=Decimal)
    asyncio.run(main(parser.parse_args().price))
