from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.features.auth import service
from app.features.auth.dependencies import SESSION_COOKIE, client_ip, optional_user
from app.features.auth.models import User
from app.features.auth.schemas import RequestCodeIn, UserOut, VerifyCodeIn

router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/request-code")
async def request_code(data: RequestCodeIn, request: Request, db: AsyncSession = Depends(get_db)):
    await service.request_code(db, data.email, client_ip(request))
    return {"sent": True, "expires_in_minutes": service.CODE_MINUTES}


@router.post("/verify-code")
async def verify_code(data: VerifyCodeIn, response: Response, db: AsyncSession = Depends(get_db)):
    user, token = await service.verify_code(db, data.email, data.code)
    settings = get_settings()
    # HttpOnly: page scripts can never read the session token.
    response.set_cookie(SESSION_COOKIE, token, max_age=settings.session_days * 86400, path="/api",
                        httponly=True, secure=settings.cookie_secure, samesite="lax")
    return {"user": UserOut.model_validate(user)}


@router.get("/me")
async def me(user: User | None = Depends(optional_user)):
    return {"user": UserOut.model_validate(user) if user else None}


@router.post("/logout")
async def logout(request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    token = request.cookies.get(SESSION_COOKIE)
    if token:
        await service.sign_out(db, token)
    response.delete_cookie(SESSION_COOKIE, path="/api")
    return {"signed_out": True}
