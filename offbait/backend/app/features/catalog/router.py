# POST (not GET) so that search words and filters travel inside the encrypted body, never in the URL.
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.catalog import service
from app.features.catalog.schemas import ListIn, ProductIn

router = APIRouter(prefix="/api/catalog", tags=["catalog"])


@router.post("/list")
async def list_products(data: ListIn, db: AsyncSession = Depends(get_db)):
    return await service.list_products(db, data)


@router.post("/product")
async def product(data: ProductIn, db: AsyncSession = Depends(get_db)):
    return await service.product_detail(db, data.slug)
