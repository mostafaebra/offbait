"""The admin area: one slice per job. Everything under `protected` requires an admin session,
so a new admin route can't be left open by forgetting a check."""
from fastapi import APIRouter, Depends

from app.features.admin.auth.dependencies import current_admin
from app.features.admin.auth.router import router as auth_router
from app.features.admin.messages.router import router as messages_router
from app.features.admin.orders.router import router as orders_router
from app.features.admin.products.router import router as products_router

protected = APIRouter(prefix="/api/admin", tags=["admin"], dependencies=[Depends(current_admin)])
for part in (products_router, orders_router, messages_router):
    protected.include_router(part)

routers = (auth_router, protected)
