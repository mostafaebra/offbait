# No auth here on purpose: features/admin/router.py protects every route it includes.
from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.admin.messages import service
from app.features.admin.messages.schemas import ListIn

router = APIRouter(prefix="/messages")


@router.post("/list")
async def list_messages(data: ListIn, db: AsyncSession = Depends(get_db)):
    return await service.list_messages(db, data.page)
