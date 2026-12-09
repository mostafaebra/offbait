"""Turns whatever the admin uploads into clean, web-sized WebP files.

The upload is never stored as it came: it's decoded and re-encoded, which drops metadata
(including GPS location from phone photos) and anything hidden inside the file.
"""
from io import BytesIO

from PIL import Image, ImageCms, ImageOps, UnidentifiedImageError

from app.core.errors import AppError

FORMATS = ("JPEG", "PNG", "WEBP")
MAX_PIXELS = 40_000_000
MIN_SIDE = 300
WIDTHS = (900, 450)


def _bad(reason: str, action: str = "Upload a JPG, PNG or WebP photo.") -> AppError:
    return AppError("IMAGE_REJECTED", "We couldn't use that image.", reason, action, 422)


def _to_srgb(image: Image.Image, mode: str) -> Image.Image:
    """Phone photos are often in a wider colour space; convert so fabric colours stay true."""
    profile = image.info.get("icc_profile")
    if profile and image.mode in ("RGB", "RGBA", "CMYK"):
        try:
            return ImageCms.profileToProfile(image, ImageCms.ImageCmsProfile(BytesIO(profile)),
                                             ImageCms.createProfile("sRGB"), outputMode=mode)
        except (ImageCms.PyCMSError, OSError, ValueError):
            pass  # a broken profile is not worth rejecting the photo for
    return image.convert(mode)


def web_versions(raw: bytes) -> dict[int, bytes]:
    """{900: webp bytes, 450: webp bytes}. CPU-bound: call it in a thread."""
    try:
        with Image.open(BytesIO(raw), formats=FORMATS) as source:
            if source.width * source.height > MAX_PIXELS:
                raise _bad("It has too many pixels.", "Resize it below 40 megapixels.")
            if min(source.size) < MIN_SIDE:
                raise _bad(f"It's smaller than {MIN_SIDE} pixels, so it would look blurry.",
                           "Upload a larger photo.")
            upright = ImageOps.exif_transpose(source)
            transparent = "A" in upright.mode or "transparency" in upright.info
            image = _to_srgb(upright, "RGBA" if transparent else "RGB")
    except (UnidentifiedImageError, Image.DecompressionBombError, OSError, SyntaxError, ValueError):
        raise _bad("The file isn't a readable JPG, PNG or WebP image.") from None

    versions = {}
    for width in WIDTHS:
        copy = image.copy()
        copy.thumbnail((width, width * 2), Image.Resampling.LANCZOS)
        out = BytesIO()
        copy.save(out, "WEBP", quality=82, method=4)
        versions[width] = out.getvalue()
    return versions
