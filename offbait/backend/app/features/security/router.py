"""The only two plaintext endpoints: the public key and a health check."""
from fastapi import APIRouter, Depends, Request
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db

router = APIRouter(prefix="/api", tags=["security"])


@router.get("/security/public-key")
async def public_key(request: Request):
    cipher = request.app.state.cipher
    return {"key": cipher.public_key, "key_id": cipher.key_id}


@router.get("/health")
async def health(db: AsyncSession = Depends(get_db)):
    await db.execute(text("SELECT 1"))
    return {"status": "ok"}
