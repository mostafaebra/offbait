from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.requests import HTTPConnection

from app.core.database import SessionLocal, get_db
from app.core.errors import AppError
from app.features.admin.auth import service
from app.features.admin.auth.models import AdminUser

ADMIN_COOKIE = "ob_admin"


def not_signed_in() -> AppError:
    return AppError("ADMIN_AUTH_REQUIRED", "Please sign in to the admin.",
                    "You're not signed in, or your session ended.", "Sign in again.", 401)


async def current_admin(request: Request, db: AsyncSession = Depends(get_db)) -> AdminUser:
    admin = await service.admin_for_token(db, request.cookies.get(ADMIN_COOKIE))
    if admin is None:
        raise not_signed_in()
    return admin


async def has_admin_session(scope) -> bool:
    """For middleware: checked before a large upload is even read."""
    token = HTTPConnection(scope).cookies.get(ADMIN_COOKIE)
    if not token:
        return False
    async with SessionLocal() as db:
        return await service.admin_for_token(db, token) is not None
