import json
import uuid

from app.features.catalog import service as catalog_service

LIST = "/api/catalog/list"


def test_plaintext_requests_are_refused(api):
    response = api.http.post(LIST, json={})
    assert response.status_code == 400
    assert response.json()["error"]["code"] == "ENCRYPTION_REQUIRED"


def test_nothing_readable_travels(api):
    response = api.post(LIST, {"q": "dusty"})
    assert response.status_code == 200
    assert response.plain["total"] == 1
    assert "Dusty" not in response.text and "dusty" not in response.text


def test_tampered_body_is_refused(api):
    request_id = str(uuid.uuid4())
    envelope = api.seal("POST", LIST, request_id, {})
    envelope["data"] = ("A" if envelope["data"][0] != "A" else "B") + envelope["data"][1:]
    response = api.http.post(LIST, content=json.dumps(envelope), headers=api.headers(request_id))
    assert response.json()["error"]["code"] == "DECRYPTION_FAILED"


def test_body_cannot_be_replayed_on_another_endpoint(api):
    request_id = str(uuid.uuid4())
    envelope = api.seal("POST", "/api/contact", request_id, {})
    response = api.http.post(LIST, content=json.dumps(envelope), headers=api.headers(request_id))
    assert response.json()["error"]["code"] == "DECRYPTION_FAILED"


def test_old_server_key_is_reported(api):
    headers = {**api.headers(str(uuid.uuid4())), "x-key-id": "0" * 16}
    response = api.http.post(LIST, headers=headers)
    assert response.status_code == 409
    assert response.json()["error"]["code"] == "KEY_EXPIRED"


def test_huge_body_is_refused(api):
    response = api.http.post(LIST, content=b"x" * 70_000, headers=api.headers(str(uuid.uuid4())))
    assert response.status_code == 413


def test_crash_is_encrypted_and_hides_details(api, monkeypatch):
    async def boom(*_):
        raise RuntimeError("secret internal detail")

    monkeypatch.setattr(catalog_service, "list_products", boom)
    response = api.post(LIST, {})
    assert response.status_code == 500
    assert response.plain["error"]["code"] == "INTERNAL_ERROR"
    assert "secret" not in json.dumps(response.plain)
    assert response.plain["error"]["request_id"]


def test_unknown_route_has_the_same_error_shape(api):
    response = api.get("/api/nope")
    assert response.status_code == 404
    assert set(response.plain["error"]) >= {"code", "message", "reason", "action", "request_id"}


def test_security_headers(api):
    response = api.http.get("/api/health")
    assert response.headers["x-content-type-options"] == "nosniff"
    assert response.headers["cache-control"] == "no-store"
