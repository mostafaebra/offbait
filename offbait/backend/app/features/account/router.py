from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.features.account import repository, service
from app.features.account.schemas import AddressIdIn, AddressIn, AddressOut, ProfileIn
from app.features.auth.dependencies import current_user
from app.features.auth.models import User
from app.features.auth.schemas import UserOut
from app.features.orders import service as orders_service

router = APIRouter(prefix="/api/account", tags=["account"])


async def _profile(db: AsyncSession, user: User) -> dict:
    return {"user": UserOut.model_validate(user),
            "addresses": [AddressOut.model_validate(a) for a in await repository.addresses(db, user.id)]}


@router.get("/overview")
async def overview(db: AsyncSession = Depends(get_db), user: User = Depends(current_user)):
    profile = await _profile(db, user)
    default = next((a for a in profile["addresses"] if a.is_default), None)
    return {"user": profile["user"], "default_address": default,
            "recent_orders": await orders_service.my_orders(db, user, limit=2)}


@router.get("/profile")
async def profile(db: AsyncSession = Depends(get_db), user: User = Depends(current_user)):
    return await _profile(db, user)


@router.post("/profile")
async def update_profile(data: ProfileIn, db: AsyncSession = Depends(get_db),
                         user: User = Depends(current_user)):
    user.first_name = data.first_name
    await db.commit()
    return await _profile(db, user)


@router.post("/addresses")
async def save_address(data: AddressIn, db: AsyncSession = Depends(get_db),
                       user: User = Depends(current_user)):
    await service.save_address(db, user, data)
    return await _profile(db, user)


@router.post("/addresses/delete")
async def delete_address(data: AddressIdIn, db: AsyncSession = Depends(get_db),
                         user: User = Depends(current_user)):
    await service.delete_address(db, user, data.id)
    return await _profile(db, user)
