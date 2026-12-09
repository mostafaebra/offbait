from sqlalchemy.ext.asyncio import AsyncSession

from app.core.errors import AppError
from app.features.account import repository as repo
from app.features.account.models import Address
from app.features.account.schemas import AddressIn
from app.features.auth.models import User

MAX_ADDRESSES = 10
FIELDS = ("full_name", "phone", "street", "city", "country")


def _not_found() -> AppError:
    return AppError("ADDRESS_NOT_FOUND", "We couldn't find that address.",
                    "It may have been deleted already.", "Refresh the page.", 404)


async def save_address(db: AsyncSession, user: User, data: AddressIn) -> None:
    existing = await repo.addresses(db, user.id)
    if data.id:
        record = await repo.address(db, user.id, data.id)
        if record is None:
            raise _not_found()
    else:
        if len(existing) >= MAX_ADDRESSES:
            raise AppError("ADDRESS_LIMIT", "Your address book is full.",
                           f"You can keep up to {MAX_ADDRESSES} addresses.", "Delete one first.")
        record = Address(user_id=user.id)
    make_default = data.is_default or not existing or record.is_default
    if make_default:
        await repo.clear_default(db, user.id)
    for field in FIELDS:
        setattr(record, field, getattr(data, field))
    record.is_default = bool(make_default)
    db.add(record)
    await db.commit()


async def remember_address(db: AsyncSession, user: User, source) -> None:
    """Used by checkout; the caller commits."""
    existing = await repo.addresses(db, user.id)
    same = any(all(getattr(a, f) == getattr(source, f) for f in FIELDS) for a in existing)
    if not same and len(existing) < MAX_ADDRESSES:
        db.add(Address(user_id=user.id, is_default=not existing,
                       **{f: getattr(source, f) for f in FIELDS}))


async def delete_address(db: AsyncSession, user: User, address_id: int) -> None:
    record = await repo.address(db, user.id, address_id)
    if record is None:
        raise _not_found()
    was_default = record.is_default
    await db.delete(record)
    await db.flush()
    remaining = await repo.addresses(db, user.id)
    if was_default and remaining:
        remaining[0].is_default = True
    await db.commit()
