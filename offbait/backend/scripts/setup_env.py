"""Creates the project .env with fresh random secrets. Run once:  python scripts/setup_env.py"""
import base64
import secrets
from pathlib import Path

from cryptography.hazmat.primitives import serialization
from cryptography.hazmat.primitives.asymmetric import ec

ENV_FILE = Path(__file__).resolve().parents[2] / ".env"


def main() -> None:
    if ENV_FILE.exists():
        raise SystemExit(f"{ENV_FILE} already exists - delete it first if you want new secrets.")
    key = ec.generate_private_key(ec.SECP256R1()).private_bytes(
        serialization.Encoding.DER, serialization.PrivateFormat.PKCS8, serialization.NoEncryption())
    password = secrets.token_urlsafe(24)
    ENV_FILE.write_text(f"""# Never commit this file.
ENVIRONMENT=development
# false only for local http://localhost. Must be true in production (HTTPS).
COOKIE_SECURE=false

MYSQL_PASSWORD={password}
MYSQL_ROOT_PASSWORD={secrets.token_urlsafe(24)}
DATABASE_URL=mysql+asyncmy://offbait:{password}@127.0.0.1:3306/offbait?charset=utf8mb4

SERVER_PRIVATE_KEY={base64.b64encode(key).decode()}
HASH_SECRET={secrets.token_urlsafe(48)}

# Email (login codes, order confirmations). Empty in development = printed in the server log.
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASSWORD=
MAIL_FROM=
SUPPORT_EMAIL=

CURRENCY=EGP
SHIPPING_FEE=
""", encoding="utf-8")
    ENV_FILE.chmod(0o600)
    print(f"Created {ENV_FILE}")


if __name__ == "__main__":
    main()
