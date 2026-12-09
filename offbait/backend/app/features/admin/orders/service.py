from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.features.admin.orders import repository as repo
from app.features.admin.orders.schemas import ListIn
from app.features.catalog.service import money
from app.features.orders import service as store_orders
from app.features.orders.models import Order

CHANGES = {
    "fulfil": {"fulfillment_status": "fulfilled"},
    "unfulfil": {"fulfillment_status": "unfulfilled"},
    "mark_paid": {"payment_status": "paid"},
    "mark_unpaid": {"payment_status": "pending"},
    "cancel": {"fulfillment_status": "cancelled", "payment_status": "void"},
}


async def list_orders(db: AsyncSession, data: ListIn) -> dict:
    orders, total = await repo.page(db, data.status, data.q, data.page)
    return {
        "total": total, "page": data.page, "page_size": repo.PAGE_SIZE,
        "orders": [{
            "number": o.number, "created_at": o.created_at.isoformat() + "Z", "full_name": o.full_name,
            "city": o.city, "phone": o.phone, "total": money(o.total), "currency": o.currency,
            "payment_status": o.payment_status, "fulfillment_status": o.fulfillment_status,
            "pieces": sum(i.quantity for i in o.items),
        } for o in orders],
    }


async def _load(db: AsyncSession, number: str) -> Order:
    order = await repo.by_number(db, number)
    if order is None:
        raise AppError("ORDER_NOT_FOUND", "We couldn't find that order.",
                       "There's no order with this number.", "Check the orders list.", 404)
    return order


def _full(order: Order) -> dict:
    return {**store_orders.serialize(order), "notes": order.notes, "has_account": order.user_id is not None}


async def get_order(db: AsyncSession, number: str) -> dict:
    return _full(await _load(db, number))


async def change_order(db: AsyncSession, number: str, action: str) -> dict:
    order = await _load(db, number)
    if not await repo.change_if_open(db, order.id, **CHANGES[action]):
        await db.rollback()
        raise AppError("ORDER_CANCELLED", "This order is cancelled.",
                       "Cancelled orders can't be changed; their pieces are already back in stock.",
                       "Ask the customer to order again.", 409)
    if action == "cancel":
        for item in sorted(order.items, key=lambda i: i.variant_id or 0):
            if item.variant_id:
                await repo.return_stock(db, item.variant_id, item.quantity)
    await db.commit()
    return await get_order(db, number)
