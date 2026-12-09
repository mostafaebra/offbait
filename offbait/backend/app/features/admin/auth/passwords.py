"""Password hashing with scrypt (built into Python, deliberately slow and memory-hard)."""
import hashlib
import hmac
import secrets

N, R, P = 2**14, 8, 5
MIN_LENGTH = 12


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=N, r=R, p=P, dklen=32)
    return f"scrypt${N}${R}${P}${salt.hex()}${digest.hex()}"


def check_password(password: str, stored: str) -> bool:
    _, n, r, p, salt, digest = stored.split("$")
    given = hashlib.scrypt(password.encode(), salt=bytes.fromhex(salt),
                           n=int(n), r=int(r), p=int(p), dklen=32)
    return hmac.compare_digest(given, bytes.fromhex(digest))


# Checked when the email doesn't exist, so both cases take the same time.
DUMMY_HASH = hash_password(secrets.token_urlsafe(16))
