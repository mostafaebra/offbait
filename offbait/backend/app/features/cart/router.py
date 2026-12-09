from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.cart import service
from app.features.cart.schemas import QuoteIn

router = APIRouter(prefix="/api/cart", tags=["cart"])


@router.post("/quote")
async def quote(data: QuoteIn, db: AsyncSession = Depends(get_db)):
    return await service.quote(db, data.items)
