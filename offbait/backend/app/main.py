import logging

from fastapi import FastAPI
from fastapi.staticfiles import StaticFiles

from app.core.config import get_settings
from app.core.crypto import PayloadCipher
from app.core.errors import register_error_handlers
from app.core.middleware.catch_errors import CatchErrorsMiddleware
from app.core.middleware.encryption import EncryptionMiddleware, LargeBody
from app.core.middleware.request_context import RequestContextMiddleware
from app.features.account.router import router as account_router
from app.features.admin.auth.dependencies import has_admin_session
from app.features.admin.products.schemas import MAX_IMAGE_BYTES
from app.features.admin.router import routers as admin_routers
from app.features.auth.router import router as auth_router
from app.features.cart.router import router as cart_router
from app.features.catalog.router import router as catalog_router
from app.features.contact.router import router as contact_router
from app.features.orders.router import router as orders_router
from app.features.security.router import router as security_router

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s %(message)s")


def create_app() -> FastAPI:
    settings = get_settings()
    docs = settings.environment == "development"
    docs_paths = frozenset({"/api/docs", "/api/openapi.json"}) if docs else frozenset()
    app = FastAPI(title="OFF BAIT API", docs_url="/api/docs" if docs else None,
                  redoc_url=None, openapi_url="/api/openapi.json" if docs else None)
    app.state.cipher = PayloadCipher(settings.server_private_key.get_secret_value())

    register_error_handlers(app)
    # Added inside-out: the last one added runs first.
    app.add_middleware(CatchErrorsMiddleware)
    # A photo travels as base64 inside the encrypted (again base64) body: about 1.8x its size.
    app.add_middleware(EncryptionMiddleware, cipher=app.state.cipher,
                       max_body_bytes=settings.max_body_bytes,
                       large_bodies={"/api/admin/colors/image": LargeBody(
                           MAX_IMAGE_BYTES * 2, has_admin_session)},
                       extra_plaintext_paths=docs_paths)
    app.add_middleware(RequestContextMiddleware)

    for router in (security_router, auth_router, catalog_router, cart_router,
                   orders_router, account_router, contact_router, *admin_routers):
        app.include_router(router)
    # In production nginx serves these straight from the shared volume.
    app.mount("/uploads", StaticFiles(directory=settings.upload_dir, check_dir=False), name="uploads")
    return app


app = create_app()
