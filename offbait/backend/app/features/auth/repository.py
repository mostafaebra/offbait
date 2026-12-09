from datetime import datetime

from sqlalchemy import delete, func, select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.features.auth.models import LoginCode, User, UserSession


async def count_codes_since(db: AsyncSession, since: datetime, *, email: str = "", ip: str = "") -> int:
    column, value = (LoginCode.email, email) if email else (LoginCode.ip, ip)
    query = select(func.count()).select_from(LoginCode).where(column == value, LoginCode.created_at >= since)
    return await db.scalar(query)


async def retire_codes(db: AsyncSession, email: str, now: datetime) -> None:
    await db.execute(update(LoginCode).where(LoginCode.email == email, LoginCode.consumed_at.is_(None))
                     .values(consumed_at=now))


async def active_code(db: AsyncSession, email: str) -> LoginCode | None:
    query = (select(LoginCode).where(LoginCode.email == email, LoginCode.consumed_at.is_(None))
             .order_by(LoginCode.id.desc()).limit(1))
    return await db.scalar(query)


async def use_attempt(db: AsyncSession, code_id: int, limit: int) -> bool:
    """Atomic: parallel guesses cannot get more than `limit` tries."""
    result = await db.execute(update(LoginCode).where(LoginCode.id == code_id, LoginCode.attempts < limit)
                              .values(attempts=LoginCode.attempts + 1))
    return result.rowcount == 1


async def consume_code(db: AsyncSession, code_id: int, now: datetime) -> bool:
    result = await db.execute(update(LoginCode).where(LoginCode.id == code_id, LoginCode.consumed_at.is_(None))
                              .values(consumed_at=now))
    return result.rowcount == 1


async def user_by_email(db: AsyncSession, email: str) -> User | None:
    return await db.scalar(select(User).where(User.email == email))


async def user_by_session(db: AsyncSession, token_hash: str, now: datetime) -> User | None:
    query = (select(User).join(UserSession, UserSession.user_id == User.id)
             .where(UserSession.token_hash == token_hash, UserSession.expires_at > now))
    return await db.scalar(query)


async def delete_session(db: AsyncSession, token_hash: str) -> None:
    await db.execute(delete(UserSession).where(UserSession.token_hash == token_hash))


async def delete_expired_sessions(db: AsyncSession, user_id: int, now: datetime) -> None:
    await db.execute(delete(UserSession).where(UserSession.user_id == user_id, UserSession.expires_at <= now))
