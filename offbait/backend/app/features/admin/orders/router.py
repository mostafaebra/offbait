# No auth here on purpose: features/admin/router.py protects every route it includes.
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.admin.orders import service
from app.features.admin.orders.schemas import ActionIn, ListIn, NumberIn

router = APIRouter(prefix="/orders")


@router.post("/list")
async def list_orders(data: ListIn, db: AsyncSession = Depends(get_db)):
    return await service.list_orders(db, data)


@router.post("/detail")
async def detail(data: NumberIn, db: AsyncSession = Depends(get_db)):
    return {"order": await service.get_order(db, data.number)}


@router.post("/action")
async def action(data: ActionIn, db: AsyncSession = Depends(get_db)):
    return {"order": await service.change_order(db, data.number, data.action)}
