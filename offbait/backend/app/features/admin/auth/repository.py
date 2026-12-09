from datetime import datetime

from sqlalchemy import delete, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.admin.auth.models import AdminLoginAttempt, AdminSession, AdminUser


async def by_email(db: AsyncSession, email: str) -> AdminUser | None:
    return await db.scalar(select(AdminUser).where(AdminUser.email == email))


async def by_session(db: AsyncSession, token_hash: str, now: datetime) -> AdminUser | None:
    query = (select(AdminUser).join(AdminSession, AdminSession.admin_id == AdminUser.id)
             .where(AdminSession.token_hash == token_hash, AdminSession.expires_at > now))
    return await db.scalar(query)


async def count_attempts(db: AsyncSession, since: datetime, *conditions) -> int:
    return await db.scalar(select(func.count(AdminLoginAttempt.id))
                           .where(AdminLoginAttempt.created_at >= since, *conditions))


async def clear_attempts(db: AsyncSession, email: str, ip: str, older_than: datetime) -> None:
    await db.execute(delete(AdminLoginAttempt).where(AdminLoginAttempt.email == email, AdminLoginAttempt.ip == ip))
    await db.execute(delete(AdminLoginAttempt).where(AdminLoginAttempt.created_at < older_than))


async def delete_session(db: AsyncSession, token_hash: str) -> None:
    await db.execute(delete(AdminSession).where(AdminSession.token_hash == token_hash))


async def delete_expired_sessions(db: AsyncSession, now: datetime) -> None:
    await db.execute(delete(AdminSession).where(AdminSession.expires_at <= now))


async def delete_sessions_of(db: AsyncSession, admin_id: int) -> None:
    await db.execute(delete(AdminSession).where(AdminSession.admin_id == admin_id))
