from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import client_ip, current_user, optional_user
from app.features.auth.models import User
from app.features.orders import service
from app.features.orders.schemas import CreateOrderIn, OrderDetailIn

router = APIRouter(prefix="/api/orders", tags=["orders"])


@router.post("/create")
async def create(data: CreateOrderIn, request: Request, db: AsyncSession = Depends(get_db),
                 user: User | None = Depends(optional_user)):
    return {"order": await service.create_order(db, data, user, client_ip(request))}


@router.get("/mine")
async def mine(db: AsyncSession = Depends(get_db), user: User = Depends(current_user)):
    return {"orders": await service.my_orders(db, user)}


@router.post("/detail")
async def detail(data: OrderDetailIn, db: AsyncSession = Depends(get_db),
                 user: User = Depends(current_user)):
    return {"order": await service.my_order(db, user, data.number)}
