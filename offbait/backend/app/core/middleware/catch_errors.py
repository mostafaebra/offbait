"""Innermost layer: turns any unhandled exception into the normal error shape,
so that even a crash is returned encrypted and without internal details."""
import logging

from app.core.errors import database_unavailable, error_response, request_id_of, unexpected_error

log = logging.getLogger("offbait.errors")


class CatchErrorsMiddleware:
    def __init__(self, app):
        self.app = app

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)
        started = False

        async def tracking_send(message):
            nonlocal started
            started = started or message["type"] == "http.response.start"
            await send(message)

        try:
            await self.app(scope, receive, tracking_send)
        except Exception as exc:
            log.exception("unhandled error request_id=%s", request_id_of(scope))
            if started:
                raise
            # A refused TCP connection to MySQL can surface as a plain OSError.
            error = database_unavailable() if isinstance(exc, ConnectionError) else unexpected_error()
            await error_response(request_id_of(scope), error)(scope, receive, send)
