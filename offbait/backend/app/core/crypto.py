"""Application-layer payload encryption (an extra layer on top of HTTPS, not a replacement).

Browser and server agree on AES-256-GCM keys with ECDH (P-256) + HKDF. The browser sends its
public key with every request, so the server keeps no per-user key state and can run as many
instances as needed (they only have to share SERVER_PRIVATE_KEY).
"""
import base64
import hashlib
import os
from dataclasses import dataclass
from functools import lru_cache

from cryptography.hazmat.primitives import hashes, serialization
from cryptography.hazmat.primitives.asymmetric import ec
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.hkdf import HKDF

SALT = b"offbait-payload-v1"


def b64encode(raw: bytes) -> str:
    return base64.b64encode(raw).decode()


def b64decode(text: str) -> bytes:
    return base64.b64decode(text, validate=True)


@dataclass(frozen=True)
class SessionKeys:
    request: AESGCM
    response: AESGCM

    def encrypt_response(self, plain: bytes, aad: str) -> dict[str, str]:
        iv = os.urandom(12)
        return {"iv": b64encode(iv), "data": b64encode(self.response.encrypt(iv, plain, aad.encode()))}

    def decrypt_request(self, envelope: dict, aad: str) -> bytes:
        return self.request.decrypt(b64decode(envelope["iv"]), b64decode(envelope["data"]), aad.encode())


class PayloadCipher:
    def __init__(self, private_key_b64: str):
        self._private = serialization.load_der_private_key(b64decode(private_key_b64), password=None)
        public = self._private.public_key().public_bytes(
            serialization.Encoding.X962, serialization.PublicFormat.UncompressedPoint)
        self.public_key = b64encode(public)
        self.key_id = hashlib.sha256(public).hexdigest()[:16]
        self.keys_for = lru_cache(maxsize=4096)(self._derive)

    def _derive(self, client_public_b64: str) -> SessionKeys:
        client = ec.EllipticCurvePublicKey.from_encoded_point(ec.SECP256R1(), b64decode(client_public_b64))
        shared = self._private.exchange(ec.ECDH(), client)

        def key(info: bytes) -> AESGCM:
            return AESGCM(HKDF(hashes.SHA256(), 32, SALT, info).derive(shared))

        return SessionKeys(request=key(b"client-to-server"), response=key(b"server-to-client"))
