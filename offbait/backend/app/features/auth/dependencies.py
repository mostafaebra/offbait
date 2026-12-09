"""Other features use these to know who is signed in."""
from fastapi import Depends, Request
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db, utcnow
from app.core.errors import AppError
from app.features.auth import repository as repo
from app.features.auth.models import User
from app.features.auth.service import token_hash

SESSION_COOKIE = "ob_session"


def client_ip(request: Request) -> str:
    return request.client.host if request.client else "unknown"


async def optional_user(request: Request, db: AsyncSession = Depends(get_db)) -> User | None:
    token = request.cookies.get(SESSION_COOKIE)
    return await repo.user_by_session(db, token_hash(token), utcnow()) if token else None


async def current_user(user: User | None = Depends(optional_user)) -> User:
    if user is None:
        raise AppError("AUTH_REQUIRED", "Please sign in.",
                       "This page is only for signed-in customers, or your session ended.",
                       "Sign in with your email.", 401)
    return user
