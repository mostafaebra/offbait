import logging
import secrets
from datetime import timedelta
from decimal import Decimal

from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import utcnow
from app.core.errors import AppError
from app.core.mailer import send_email
from app.features.account import service as account_service
from app.features.auth.models import User
from app.features.cart import service as cart_service
from app.features.catalog.service import money
from app.features.orders import repository as repo
from app.features.orders.models import Order, OrderItem
from app.features.orders.schemas import CreateOrderIn

log = logging.getLogger("offbait.orders")
ORDERS_PER_IP_PER_HOUR = 10
ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"


def serialize(order: Order) -> dict:
    return {
        "number": order.number, "created_at": order.created_at.isoformat() + "Z",
        "email": order.email, "full_name": order.full_name, "phone": order.phone,
        "street": order.street, "city": order.city, "country": order.country,
        "payment_method": "Cash on delivery", "payment_status": order.payment_status,
        "fulfillment_status": order.fulfillment_status, "currency": order.currency,
        "subtotal": money(order.subtotal), "shipping_fee": money(order.shipping_fee),
        "total": money(order.total),
        "items": [{"name": i.product_name, "color_name": i.color_name, "size": i.size,
                   "image": i.image, "unit_price": money(i.unit_price), "quantity": i.quantity,
                   "line_total": money(i.unit_price * i.quantity)} for i in order.items],
    }


def _replay(order: Order, email: str) -> dict:
    if order.email != email:
        raise AppError("DUPLICATE_REQUEST", "We couldn't place that order.",
                       "This checkout was already used.", "Reload the checkout page.", 409)
    return {**serialize(order), "confirmation_sent": False}


async def create_order(db: AsyncSession, data: CreateOrderIn, user: User | None, ip: str) -> dict:
    email = data.email.lower()
    try:
        return await _place_order(db, data, user, ip, email)
    except (AppError, IntegrityError):
        # A twin of this request may have won the race (and taken the last piece).
        # If so, the customer's order exists: return it instead of an error.
        await db.rollback()
        winner = await repo.by_idempotency_key(db, data.idempotency_key)
        if winner:
            return _replay(winner, email)
        raise


async def _place_order(db: AsyncSession, data: CreateOrderIn, user: User | None, ip: str,
                       email: str) -> dict:
    existing = await repo.by_idempotency_key(db, data.idempotency_key)
    if existing:  # double click or retry after a network drop: same order, not a second one
        return _replay(existing, email)
    if await repo.count_from_ip(db, ip, utcnow() - timedelta(hours=1)) >= ORDERS_PER_IP_PER_HOUR:
        raise AppError("TOO_MANY_ORDERS", "Too many orders right now.",
                       "Several orders were placed from your network in the last hour.",
                       "Try again later, or contact us.", 429)

    quote = await cart_service.quote(db, data.items)
    if not quote["can_checkout"]:
        raise AppError("CART_NOT_READY", **quote["blocker"], status=409)
    if data.expected_total is not None and data.expected_total != Decimal(quote["total"]):
        raise AppError("PRICE_CHANGED", "The total changed.",
                       "A price or fee was updated after you opened checkout.",
                       "Check the new total, then place the order again.", 409)

    items = []
    # Always lock stock rows in the same order, so two big carts can't deadlock each other.
    for line in sorted(quote["lines"], key=lambda item: item["variant_id"]):
        if line["stock"] is not None and not await repo.take_stock(db, line["variant_id"], line["quantity"]):
            raise AppError("OUT_OF_STOCK", "An item just sold out.",
                           f"{line['name']} ({line['color_name']}, {line['size']}) is no longer "
                           "available in that quantity.", "Review your cart.", 409)
        items.append(OrderItem(
            variant_id=line["variant_id"], product_name=line["name"], color_name=line["color_name"],
            size=line["size"], image=line["image"], quantity=line["quantity"],
            unit_price=Decimal(line["unit_price"])))

    order = Order(
        number="OB-" + "".join(secrets.choice(ALPHABET) for _ in range(8)),
        idempotency_key=data.idempotency_key, user_id=user.id if user else None, email=email,
        full_name=data.full_name, phone=data.phone, street=data.street, city=data.city,
        country=data.country, notes=data.notes, currency=quote["currency"],
        subtotal=Decimal(quote["subtotal"]), total=Decimal(quote["total"]),
        shipping_fee=Decimal(quote["shipping_fee"]) if quote["shipping_fee"] else None,
        ip=ip, items=items, created_at=utcnow())
    db.add(order)
    if user and data.save_address:
        await account_service.remember_address(db, user, data)
    await db.commit()

    sent = False
    try:
        sent = await send_email(email, f"OFF BAIT order {order.number}",
                                f"Thanks {order.full_name}! We received order {order.number}.\n"
                                f"Total: {money(order.total)} {order.currency}, cash on delivery.")
    except AppError:  # the order is already saved; a mail problem must not report it as failed
        log.warning("confirmation email not sent for %s", order.number)
    return {**serialize(order), "confirmation_sent": sent}


async def my_orders(db: AsyncSession, user: User, limit: int = 50) -> list[dict]:
    return [serialize(o) for o in await repo.for_user(db, user, limit)]


async def my_order(db: AsyncSession, user: User, number: str) -> dict:
    order = await repo.one_for_user(db, user, number)
    if order is None:
        raise AppError("ORDER_NOT_FOUND", "We couldn't find that order.",
                       "There's no order with this number on your account.",
                       "Check your orders list.", 404)
    return serialize(order)
