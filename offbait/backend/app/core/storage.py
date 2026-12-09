"""Where uploaded product photos live.

Local disk (a Docker volume). To run backend servers on several machines, replace these two
functions with object storage (S3 or similar); nothing else needs to change.
"""
import logging
import re
import secrets
from pathlib import Path

from app.core.config import get_settings

PREFIX = "/uploads/products/"
NAME = re.compile(r"[0-9a-f]{32}")
log = logging.getLogger("offbait.storage")


def _folder() -> Path:
    return get_settings().upload_dir / "products"


def save(versions: dict[int, bytes]) -> str:
    """Writes name-450.webp / name-900.webp and returns the public base path."""
    folder = _folder()
    folder.mkdir(parents=True, exist_ok=True)
    name = secrets.token_hex(16)  # random, never taken from the uploaded file name
    for width, data in versions.items():
        (folder / f"{name}-{width}.webp").write_bytes(data)
    return PREFIX + name


def delete(base: str) -> None:
    """Removes an uploaded photo. Paths that aren't our uploads are left alone."""
    name = base.removeprefix(PREFIX)
    if not base.startswith(PREFIX) or not NAME.fullmatch(name):
        return
    for path in _folder().glob(f"{name}-*.webp"):
        try:
            path.unlink()
        except OSError:
            log.warning("could not delete %s", path)
