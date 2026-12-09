"""Admin sign-in: email + password, limited attempts, short server-side sessions."""
import asyncio
import hashlib
import secrets
from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import utcnow
from app.core.errors import AppError
from app.features.admin.auth import repository as repo
from app.features.admin.auth.models import AdminLoginAttempt, AdminSession, AdminUser
from app.features.admin.auth.passwords import DUMMY_HASH, check_password

SESSION_HOURS = 12
WINDOW_MINUTES = 15
FAILS_PER_EMAIL_AND_IP = 5
FAILS_PER_IP = 20
FAILS_PER_EMAIL = 50   # high on purpose: a stranger must not be able to lock the owner out easily


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


async def _reserve_attempt(db: AsyncSession, email: str, ip: str) -> None:
    """The attempt is saved *before* the password is checked, so parallel guesses can't slip through."""
    now = utcnow()
    since = now - timedelta(minutes=WINDOW_MINUTES)
    attempt = AdminLoginAttempt(email=email, ip=ip, created_at=now)
    db.add(attempt)
    await db.commit()

    same_ip = AdminLoginAttempt.ip == ip
    same_email = AdminLoginAttempt.email == email
    blocked = (await repo.count_attempts(db, since, same_email, same_ip) > FAILS_PER_EMAIL_AND_IP
               or await repo.count_attempts(db, since, same_ip) > FAILS_PER_IP
               or await repo.count_attempts(db, since, same_email) > FAILS_PER_EMAIL)
    if blocked:
        await db.delete(attempt)
        await db.commit()
        raise AppError("TOO_MANY_LOGINS", "Too many sign-in attempts.",
                       "The password was wrong several times in a row.",
                       f"Wait {WINDOW_MINUTES} minutes, then try again.", 429)


async def sign_in(db: AsyncSession, email: str, password: str, ip: str) -> tuple[AdminUser, str]:
    email = email.lower()
    await _reserve_attempt(db, email, ip)
    admin = await repo.by_email(db, email)
    stored = admin.password_hash if admin else DUMMY_HASH
    correct = await asyncio.to_thread(check_password, password, stored)
    if admin is None or not correct:
        raise AppError("ADMIN_LOGIN_FAILED", "That didn't work.",
                       "The email or the password is wrong.", "Check both and try again.")

    now = utcnow()
    await repo.clear_attempts(db, email, ip, now - timedelta(days=1))
    await repo.delete_expired_sessions(db, now)
    token = secrets.token_urlsafe(32)
    db.add(AdminSession(token_hash=token_hash(token), admin_id=admin.id,
                        expires_at=now + timedelta(hours=SESSION_HOURS)))
    await db.commit()
    return admin, token


async def admin_for_token(db: AsyncSession, token: str | None) -> AdminUser | None:
    return await repo.by_session(db, token_hash(token), utcnow()) if token else None


async def sign_out(db: AsyncSession, token: str) -> None:
    await repo.delete_session(db, token_hash(token))
    await db.commit()
