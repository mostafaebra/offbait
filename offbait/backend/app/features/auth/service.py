"""Passwordless sign-in: a 6-digit code by email, then a server-side session."""
import hashlib
import hmac
import secrets
from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings
from app.core.database import utcnow
from app.core.errors import AppError
from app.core.mailer import send_email
from app.features.auth import repository as repo
from app.features.auth.models import LoginCode, User, UserSession

CODE_MINUTES = 10
CODE_ATTEMPTS = 5
CODES_PER_EMAIL = 3
CODES_PER_IP = 10


def _code_hash(email: str, code: str) -> str:
    secret = get_settings().hash_secret.get_secret_value().encode()
    return hmac.new(secret, f"{email}:{code}".encode(), hashlib.sha256).hexdigest()


def token_hash(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def _new_code_needed(code: str, reason: str) -> AppError:
    return AppError(code, "That code can't be used.", reason, "Request a new code.")


async def request_code(db: AsyncSession, email: str, ip: str) -> None:
    email, now = email.lower(), utcnow()
    since = now - timedelta(minutes=CODE_MINUTES)
    if (await repo.count_codes_since(db, since, email=email) >= CODES_PER_EMAIL
            or await repo.count_codes_since(db, since, ip=ip) >= CODES_PER_IP):
        raise AppError("TOO_MANY_CODES", "Too many codes requested.",
                       f"We limit how many codes can be sent every {CODE_MINUTES} minutes "
                       "to protect your account.", "Wait a few minutes, then try again.", 429)

    code = f"{secrets.randbelow(1_000_000):06d}"
    await repo.retire_codes(db, email, now)
    db.add(LoginCode(email=email, ip=ip, code_hash=_code_hash(email, code),
                     expires_at=now + timedelta(minutes=CODE_MINUTES)))
    await db.flush()
    await send_email(email, "Your OFF BAIT sign-in code",
                     f"Your sign-in code is {code}\nIt works for {CODE_MINUTES} minutes.")
    await db.commit()


async def verify_code(db: AsyncSession, email: str, code: str) -> tuple[User, str]:
    email, now = email.lower(), utcnow()
    record = await repo.active_code(db, email)
    if record is None:
        raise _new_code_needed("CODE_NOT_FOUND", "There's no active code for this email.")
    if record.expires_at <= now:
        raise _new_code_needed("CODE_EXPIRED", f"Codes only work for {CODE_MINUTES} minutes.")
    if not await repo.use_attempt(db, record.id, CODE_ATTEMPTS):
        raise _new_code_needed("TOO_MANY_ATTEMPTS", f"It was entered wrong {CODE_ATTEMPTS} times.")
    await db.commit()  # the attempt must be remembered even if the code is wrong

    if not hmac.compare_digest(record.code_hash, _code_hash(email, code)):
        raise AppError("CODE_INCORRECT", "That code isn't right.",
                       "It doesn't match the latest code we sent to this email.",
                       "Check the newest email and try again.")
    if not await repo.consume_code(db, record.id, now):
        raise _new_code_needed("CODE_USED", "It was already used.")

    user = await repo.user_by_email(db, email)
    if user is None:
        user = User(email=email)
        db.add(user)
        await db.flush()
    token = secrets.token_urlsafe(32)
    await repo.delete_expired_sessions(db, user.id, now)
    db.add(UserSession(token_hash=token_hash(token), user_id=user.id,
                       expires_at=now + timedelta(days=get_settings().session_days)))
    await db.commit()
    return user, token


async def sign_out(db: AsyncSession, token: str) -> None:
    await repo.delete_session(db, token_hash(token))
    await db.commit()
