from fastapi import APIRouter, Depends, Request, Response
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import get_db
from app.features.admin.auth import service
from app.features.admin.auth.dependencies import ADMIN_COOKIE, current_admin
from app.features.admin.auth.models import AdminUser
from app.features.admin.auth.schemas import AdminOut, LoginIn
from app.features.auth.dependencies import client_ip

router = APIRouter(prefix="/api/admin/auth", tags=["admin"])


@router.post("/login")
async def login(data: LoginIn, request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    admin, token = await service.sign_in(db, data.email, data.password, client_ip(request))
    # Strict + a path of its own: never sent by other sites, or with storefront requests.
    response.set_cookie(ADMIN_COOKIE, token, max_age=service.SESSION_HOURS * 3600, path="/api/admin",
                        httponly=True, secure=get_settings().cookie_secure, samesite="strict")
    return {"admin": AdminOut.model_validate(admin)}


@router.get("/me")
async def me(admin: AdminUser = Depends(current_admin)):
    return {"admin": AdminOut.model_validate(admin)}


@router.post("/logout")
async def logout(request: Request, response: Response, db: AsyncSession = Depends(get_db)):
    token = request.cookies.get(ADMIN_COOKIE)
    if token:
        await service.sign_out(db, token)
    response.delete_cookie(ADMIN_COOKIE, path="/api/admin")
    return {"signed_out": True}
