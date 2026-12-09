"""Tests run against a real MySQL database. Point TEST_DATABASE_URL at an EMPTY throwaway one:
every table in it is dropped and recreated."""
import asyncio
import json
import os
import tempfile
import uuid

import pytest

TEST_URL = os.environ.get("TEST_DATABASE_URL")
if not TEST_URL:
    raise RuntimeError("Set TEST_DATABASE_URL to a throwaway MySQL database (it will be wiped).")
os.environ.update(DATABASE_URL=TEST_URL, ENVIRONMENT="test", COOKIE_SECURE="false", SMTP_HOST="",
                  SUPPORT_EMAIL="", SHIPPING_FEE="", UPLOAD_DIR=tempfile.mkdtemp(prefix="ob-uploads-"))

from cryptography.hazmat.primitives import hashes, serialization  # noqa: E402
from cryptography.hazmat.primitives.asymmetric import ec  # noqa: E402
from cryptography.hazmat.primitives.ciphers.aead import AESGCM  # noqa: E402
from cryptography.hazmat.primitives.kdf.hkdf import HKDF  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402
from sqlalchemy import delete  # noqa: E402

from app.core.crypto import SALT, b64decode, b64encode  # noqa: E402
from app.core.database import Base, SessionLocal, engine  # noqa: E402
from app.features.auth import service as auth_service  # noqa: E402
from app.main import app  # noqa: E402
from app.seed import seed_store  # noqa: E402


class EncryptedClient:
    """Does exactly what frontend/src/shared/api does."""

    def __init__(self, http: TestClient):
        self.http = http
        info = http.get("/api/security/public-key").json()
        self.key_id = info["key_id"]
        private = ec.generate_private_key(ec.SECP256R1())
        server = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), b64decode(info["key"]))
        shared = private.exchange(ec.ECDH(), server)
        derive = lambda label: AESGCM(HKDF(hashes.SHA256(), 32, SALT, label).derive(shared))  # noqa: E731
        self.send_key, self.receive_key = derive(b"client-to-server"), derive(b"server-to-client")
        self.public = b64encode(private.public_key().public_bytes(
            serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint))

    def headers(self, request_id):
        return {"x-client-key": self.public, "x-key-id": self.key_id, "x-request-id": request_id}

    def seal(self, method, path, request_id, data):
        iv = os.urandom(12)
        sealed = self.send_key.encrypt(iv, json.dumps(data).encode(),
                                       f"req|{method}|{path}|{request_id}".encode())
        return {"iv": b64encode(iv), "data": b64encode(sealed)}

    def call(self, method, path, data=None):
        request_id = str(uuid.uuid4())
        body = None if data is None else json.dumps(self.seal(method, path, request_id, data))
        response = self.http.request(method, path, content=body, headers=self.headers(request_id))
        assert response.headers["x-encrypted"] == "1", response.text
        envelope = response.json()
        plain = self.receive_key.decrypt(
            b64decode(envelope["iv"]), b64decode(envelope["data"]),
            f"res|{method}|{path}|{request_id}|{response.status_code}".encode())
        response.plain = json.loads(plain)
        return response

    def post(self, path, data=None):
        return self.call("POST", path, data)

    def get(self, path):
        return self.call("GET", path)


async def _reset_schema():
    async with engine.begin() as connection:
        await connection.run_sync(Base.metadata.drop_all)
        await connection.run_sync(Base.metadata.create_all)
    await engine.dispose()  # tests use a different event loop


async def _clean():
    """Every test starts from a brand-new store: just the launch product, no price."""
    async with SessionLocal() as db:
        for table in reversed(Base.metadata.sorted_tables):
            await db.execute(delete(table))
        await db.commit()
    await seed_store()


@pytest.fixture(scope="session")
def http():
    asyncio.run(_reset_schema())
    with TestClient(app, raise_server_exceptions=False) as client:
        yield client


@pytest.fixture
def api(http):
    http.portal.call(_clean)
    http.cookies.clear()
    return EncryptedClient(http)


@pytest.fixture
def db_run(http):
    """Run an update directly on the database: db_run(statement)."""
    async def execute(statement):
        async with SessionLocal() as db:
            await db.execute(statement)
            await db.commit()
    return lambda statement: http.portal.call(execute, statement)


@pytest.fixture
def mailbox(monkeypatch):
    sent = []

    async def fake_send(to, subject, body):
        sent.append((to, subject, body))
        return True

    monkeypatch.setattr(auth_service, "send_email", fake_send)
    return sent
