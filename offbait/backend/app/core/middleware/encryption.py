"""Decrypts every /api request body and encrypts every /api response body."""
import json
import logging
from collections.abc import Awaitable, Callable
from dataclasses import dataclass

from starlette.datastructures import Headers

from app.core.crypto import PayloadCipher
from app.core.errors import AppError, database_unavailable, error_response, request_id_of

PLAINTEXT_PATHS = {"/api/security/public-key", "/api/health"}
log = logging.getLogger("offbait.errors")


@dataclass(frozen=True)
class LargeBody:
    """A path that accepts more than the normal limit, but only if `allowed` says so."""

    max_bytes: int
    allowed: Callable[[dict], Awaitable[bool]]


class EncryptionMiddleware:
    def __init__(self, app, cipher: PayloadCipher, max_body_bytes: int,
                 large_bodies: dict[str, LargeBody] | None = None,
                 extra_plaintext_paths: frozenset[str] = frozenset()):
        self.app, self.cipher, self.max_body_bytes = app, cipher, max_body_bytes
        self.large_bodies = large_bodies or {}
        self.plaintext_paths = PLAINTEXT_PATHS | extra_plaintext_paths

    async def __call__(self, scope, receive, send):
        path = scope.get("path", "")
        if scope["type"] != "http" or not path.startswith("/api/") or path in self.plaintext_paths:
            return await self.app(scope, receive, send)

        headers = Headers(scope=scope)
        request_id = request_id_of(scope)

        async def fail(code: str, reason: str, status: int = 400,
                       action: str = "Refresh the page and try again."):
            error = AppError(code, "We couldn't read your request securely.", reason, action, status)
            await error_response(request_id, error)(scope, receive, send)

        client_key = headers.get("x-client-key")
        if not client_key:
            return await fail("ENCRYPTION_REQUIRED", "The request wasn't encrypted.")
        if headers.get("x-key-id") != self.cipher.key_id:
            return await fail("KEY_EXPIRED", "The security key changed since the page loaded.", 409)
        try:
            keys = self.cipher.keys_for(client_key)
        except Exception:
            return await fail("INVALID_CLIENT_KEY", "Your browser sent an invalid security key.")

        limit = self.max_body_bytes
        large = self.large_bodies.get(path)
        if large:
            try:
                allowed = await large.allowed(scope)
            except Exception:
                log.exception("could not check upload permission request_id=%s", request_id)
                return await error_response(request_id, database_unavailable())(scope, receive, send)
            if not allowed:
                error = AppError("ADMIN_AUTH_REQUIRED", "Please sign in to the admin.",
                                 "You're not signed in, or your session ended.", "Sign in again.", 401)
                return await error_response(request_id, error)(scope, receive, send)
            limit = large.max_bytes

        body = bytearray()
        while True:
            message = await receive()
            if message["type"] == "http.disconnect":
                return
            body += message.get("body", b"")
            if len(body) > limit:
                return await fail("REQUEST_TOO_LARGE", "The data you sent is too large.", 413,
                                  "Send something smaller and try again.")
            if not message.get("more_body"):
                break

        binding = f"{scope['method']}|{path}|{request_id}"
        plain = b""
        if body:
            try:
                plain = keys.decrypt_request(json.loads(bytes(body)), f"req|{binding}")
            except Exception:
                return await fail("DECRYPTION_FAILED",
                                  "The data was damaged or changed on the way to us.")

        kept = [(k, v) for k, v in scope["headers"] if k not in (b"content-length", b"content-type")]
        kept += [(b"content-type", b"application/json"), (b"content-length", str(len(plain)).encode())]
        inner_scope = {**scope, "headers": kept}
        delivered = False

        async def inner_receive():
            nonlocal delivered
            if delivered:
                return await receive()
            delivered = True
            return {"type": "http.request", "body": plain, "more_body": False}

        start: dict = {}
        chunks = bytearray()

        async def capture(message):
            if message["type"] == "http.response.start":
                start.update(message)
            elif message["type"] == "http.response.body":
                chunks.extend(message.get("body", b""))

        await self.app(inner_scope, inner_receive, capture)

        envelope = keys.encrypt_response(bytes(chunks), f"res|{binding}|{start['status']}")
        out = json.dumps(envelope).encode()
        response_headers = [(k, v) for k, v in start["headers"]
                            if k.lower() not in (b"content-length", b"content-type")]
        response_headers += [(b"content-type", b"application/json"),
                             (b"content-length", str(len(out)).encode()),
                             (b"x-encrypted", b"1")]
        await send({**start, "headers": response_headers})
        await send({"type": "http.response.body", "body": out})
