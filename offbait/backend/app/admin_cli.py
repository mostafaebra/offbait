"""Admin accounts are managed only from the server.

    python -m app.admin_cli create you@example.com     # also resets the password of an existing admin
    python -m app.admin_cli list
    python -m app.admin_cli remove you@example.com

The password is asked for, never passed on the command line (so it doesn't end up in shell history).
"""
import argparse
import asyncio
import getpass

from pydantic import EmailStr, TypeAdapter, ValidationError
from sqlalchemy import select

from app.core.database import SessionLocal, engine
from app.features.admin.auth import repository as repo
from app.features.admin.auth.models import AdminUser
from app.features.admin.auth.passwords import MIN_LENGTH, hash_password


def valid_email(email: str) -> str:
    try:
        return TypeAdapter(EmailStr).validate_python(email.strip()).lower()
    except ValidationError:
        raise SystemExit(f"'{email}' isn't a valid email address.") from None


def ask_password() -> str:
    password = getpass.getpass(f"New password (at least {MIN_LENGTH} characters): ")
    if not MIN_LENGTH <= len(password) <= 200:
        raise SystemExit(f"Not saved: use {MIN_LENGTH} to 200 characters.")
    if getpass.getpass("Type it again: ") != password:
        raise SystemExit("Not saved: the two passwords don't match.")
    return password


async def save(email: str, password: str) -> str:
    async with SessionLocal() as db:
        admin = await repo.by_email(db, email)
        if admin:
            admin.password_hash = hash_password(password)
            await repo.delete_sessions_of(db, admin.id)  # a reset signs every device out
            done = f"Password changed for {email}."
        else:
            db.add(AdminUser(email=email, password_hash=hash_password(password)))
            done = f"Admin created: {email}"
        await db.commit()
    return done


async def run(args) -> str:
    try:
        if args.command == "create":
            return await save(valid_email(args.email), ask_password())
        async with SessionLocal() as db:
            if args.command == "list":
                emails = list(await db.scalars(select(AdminUser.email).order_by(AdminUser.id)))
                return "\n".join(emails) or "No admins yet."
            admin = await repo.by_email(db, valid_email(args.email))
            if admin is None:
                return "No admin with that email."
            await repo.delete_sessions_of(db, admin.id)
            await db.delete(admin)
            await db.commit()
            return "Removed."
    finally:
        await engine.dispose()


def main() -> None:
    parser = argparse.ArgumentParser(description="Manage admin accounts.")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("create", help="create an admin, or reset a password").add_argument("email")
    commands.add_parser("remove", help="delete an admin").add_argument("email")
    commands.add_parser("list", help="show admin emails")
    print(asyncio.run(run(parser.parse_args())))


if __name__ == "__main__":
    main()
