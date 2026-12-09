from fastapi import APIRouter, Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.auth.dependencies import client_ip
from app.features.contact import service
from app.features.contact.schemas import ContactIn

router = APIRouter(prefix="/api/contact", tags=["contact"])


@router.post("")
async def contact(data: ContactIn, request: Request, db: AsyncSession = Depends(get_db)):
    await service.send_message(db, data, client_ip(request))
    return {"sent": True}
