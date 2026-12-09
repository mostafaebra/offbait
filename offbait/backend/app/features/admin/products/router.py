# No auth here on purpose: features/admin/router.py protects every route it includes.
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.admin.products import service
from app.features.admin.products.schemas import (ColorIn, IdIn, ImageSlotIn, ImageUploadIn, ProductIn,
                                                 PublishIn)

router = APIRouter()


@router.get("/products")
async def list_products(db: AsyncSession = Depends(get_db)):
    return await service.list_products(db)


@router.post("/products/detail")
async def detail(data: IdIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.get_product(db, data.id)}


@router.post("/products/save")
async def save(data: ProductIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.save_product(db, data)}


@router.post("/products/publish")
async def publish(data: PublishIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.set_published(db, data.id, data.published)}


@router.post("/products/delete")
async def delete(data: IdIn, db: AsyncSession = Depends(get_db)):
    await service.delete_product(db, data.id)
    return {"deleted": True}


@router.post("/colors/save")
async def save_color(data: ColorIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.save_color(db, data)}


@router.post("/colors/delete")
async def delete_color(data: IdIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.delete_color(db, data.id)}


@router.post("/colors/image")
async def upload_image(data: ImageUploadIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.upload_image(db, data)}


@router.post("/colors/image/delete")
async def delete_image(data: ImageSlotIn, db: AsyncSession = Depends(get_db)):
    return {"product": await service.delete_image(db, data.color_id, data.view)}
