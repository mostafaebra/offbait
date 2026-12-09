"""One error shape for the whole API.

{"error": {"code", "message", "reason", "action", "fields", "request_id"}}

`message` says what happened, `reason` why, `action` what the user can do.
Internal details (SQL, stack traces) only ever go to the server log.
"""
import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from sqlalchemy.exc import IntegrityError, InterfaceError, OperationalError
from starlette.exceptions import HTTPException

log = logging.getLogger("offbait.errors")


class AppError(Exception):
    def __init__(self, code: str, message: str, reason: str, action: str = "",
                 status: int = 400, fields: dict[str, str] | None = None):
        super().__init__(f"{code}: {reason}")
        self.code, self.message, self.reason = code, message, reason
        self.action, self.status, self.fields = action, status, fields


def error_response(request_id: str, err: AppError) -> JSONResponse:
    body = {"code": err.code, "message": err.message, "reason": err.reason,
            "action": err.action, "request_id": request_id}
    if err.fields:
        body["fields"] = err.fields
    return JSONResponse({"error": body}, status_code=err.status)


def request_id_of(scope: dict) -> str:
    return scope.get("state", {}).get("request_id", "-")


def database_unavailable() -> AppError:
    return AppError("DATABASE_UNAVAILABLE", "We can't reach our data right now.",
                    "The store's database isn't responding.",
                    "Please try again in a minute.", 503)


def unexpected_error() -> AppError:
    return AppError("INTERNAL_ERROR", "Something went wrong on our side.",
                    "The server hit an unexpected problem while handling your request.",
                    "Try again. If it keeps happening, contact us with the request ID.", 500)


# Friendlier wording for fields where "invalid value" would not help.
FIELD_REASONS = {
    "email": "Please enter a valid email address.",
    "code": "Enter the 6-digit code from your email.",
    "phone": "Enter a valid phone number (7 to 20 digits).",
    "quantity": "Quantity must be between 1 and 10.",
    "price": "Enter a price above 0, with up to 2 decimals.",
    "color_hex": "Pick a color.",
    "stock": "Stock must be a whole number from 0, or empty.",
    "sizes": "Choose at least one size, and list each size once.",
    "data": "The photo is too large (6 MB at most).",
}


def _field_reason(field: str, err: dict) -> str:
    kind, ctx = err["type"], err.get("ctx", {})
    if kind == "missing" or (kind == "string_too_short" and not err.get("input")):
        return "This field is required."
    if field.split(".")[-1] in FIELD_REASONS:
        return FIELD_REASONS[field.split(".")[-1]]
    if kind == "string_too_short":
        return f"Use at least {ctx.get('min_length')} characters."
    if kind == "string_too_long":
        return f"Keep it under {ctx.get('max_length')} characters."
    if kind == "extra_forbidden":
        return "This field isn't expected."
    return "This value isn't valid."


def register_error_handlers(app: FastAPI) -> None:
    @app.exception_handler(AppError)
    async def app_error(request: Request, exc: AppError):
        return error_response(request_id_of(request.scope), exc)

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        fields: dict[str, str] = {}
        for err in exc.errors():
            name = ".".join(str(p) for p in err["loc"][1:]) or "body"
            fields.setdefault(name, _field_reason(name, err))
        first = next(iter(fields.items()), ("body", "The request is empty."))
        return error_response(request_id_of(request.scope), AppError(
            "VALIDATION_ERROR", "Please check the highlighted fields.",
            first[1], "Fix the fields and send again.", 422, fields))

    @app.exception_handler(HTTPException)
    async def http_error(request: Request, exc: HTTPException):
        reasons = {404: ("NOT_FOUND", "We couldn't find that.", "This address doesn't exist."),
                   405: ("METHOD_NOT_ALLOWED", "That action isn't allowed.",
                         "This address doesn't accept this kind of request.")}
        code, message, reason = reasons.get(
            exc.status_code, ("REQUEST_FAILED", "The request failed.", "The server refused it."))
        return error_response(request_id_of(request.scope),
                              AppError(code, message, reason, "Go back and try again.", exc.status_code))

    async def db_down(request: Request, exc: Exception):
        log.error("database error request_id=%s", request_id_of(request.scope), exc_info=exc)
        return error_response(request_id_of(request.scope), database_unavailable())

    app.add_exception_handler(OperationalError, db_down)
    app.add_exception_handler(InterfaceError, db_down)

    @app.exception_handler(IntegrityError)
    async def conflict(request: Request, exc: IntegrityError):
        log.warning("integrity error request_id=%s", request_id_of(request.scope), exc_info=exc)
        return error_response(request_id_of(request.scope), AppError(
            "CONFLICT", "We couldn't save that.",
            "It clashes with something saved a moment ago.", "Refresh the page and try again.", 409))
