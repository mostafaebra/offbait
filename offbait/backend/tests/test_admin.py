import base64
import uuid
from datetime import datetime
from io import BytesIO

import pytest
from PIL import Image
from sqlalchemy import select, update

from app.core import storage
from app.core.config import get_settings
from app.core.database import SessionLocal
from app.features.admin.auth.models import AdminSession, AdminUser
from app.features.admin.auth.passwords import hash_password
from app.features.catalog.models import Product, Variant
from app.main import app

EMAIL, PASSWORD = "owner@example.com", "a long test password"
PASSWORD_HASH = hash_password(PASSWORD)


@pytest.fixture
def owner(api, http):
    async def add():
        async with SessionLocal() as db:
            db.add(AdminUser(email=EMAIL, password_hash=PASSWORD_HASH))
            await db.commit()
    http.portal.call(add)
    return api


@pytest.fixture
def admin(owner):
    assert owner.post("/api/admin/auth/login", {"email": EMAIL, "password": PASSWORD}).status_code == 200
    return owner


def photo(size=(1200, 1500), fmt="JPEG", mode="RGB", color="#7b5aa7", **save_options) -> str:
    out = BytesIO()
    Image.new(mode, size, color).save(out, fmt, **save_options)
    return base64.b64encode(out.getvalue()).decode()


def code(response) -> str:
    return response.plain["error"]["code"]


def new_product(admin, **changes) -> dict:
    data = {"name": "Deep Hoodie", "category": "Hoodies", "price": "800", **changes}
    response = admin.post("/api/admin/products/save", data)
    assert response.status_code == 200, response.plain
    return response.plain["product"]


def add_color(admin, product_id, stock=5, **changes) -> dict:
    data = {"product_id": product_id, "color_name": "Sea Blue", "color_hex": "#1e3a5f",
            "sizes": [{"size": "M", "stock": stock}, {"size": "L", "stock": None}], **changes}
    response = admin.post("/api/admin/colors/save", data)
    assert response.status_code == 200, response.plain
    return response.plain["product"]


def live_product(admin, stock=5) -> dict:
    product = add_color(admin, new_product(admin)["id"], stock=stock)
    color_id = product["colors"][0]["id"]
    admin.post("/api/admin/colors/image", {"color_id": color_id, "view": "front", "data": photo()})
    response = admin.post("/api/admin/products/publish", {"id": product["id"], "published": True})
    assert response.status_code == 200, response.plain
    return response.plain["product"]


def stock_of(http, color_id, size="M"):
    async def read():
        async with SessionLocal() as db:
            return await db.scalar(select(Variant.stock).where(Variant.colorway_id == color_id,
                                                               Variant.size == size))
    return http.portal.call(read)


def uploaded_files() -> set[str]:
    return {p.name for p in (get_settings().upload_dir / "products").glob("*.webp")}


def order_for(api, variant_id, quantity=1, **changes):
    return api.post("/api/orders/create", {
        "idempotency_key": str(uuid.uuid4()), "items": [{"variant_id": variant_id, "quantity": quantity}],
        "email": "buyer@example.com", "full_name": "Test Buyer", "phone": "01000000000",
        "street": "1 Test Street", "city": "Cairo", **changes})


# ---------- who may enter

def test_every_admin_route_needs_an_admin(api):
    open_to_all = {"/api/admin/auth/login", "/api/admin/auth/logout"}
    checked = []
    for path, operations in app.openapi()["paths"].items():
        # The photo upload is refused earlier, before its body is read (next test).
        if not path.startswith("/api/admin/") or path in open_to_all or path == "/api/admin/colors/image":
            continue
        for method in operations:
            response = api.call(method.upper(), path, None if method == "get" else {})
            assert response.status_code == 401, (method, path, response.plain)
            assert code(response) == "ADMIN_AUTH_REQUIRED"
            checked.append(path)
    assert len(checked) >= 13, checked


def test_upload_is_refused_before_reading_without_an_admin(api):
    request_id = str(uuid.uuid4())
    response = api.http.post("/api/admin/colors/image", content=b"x" * 500_000,
                             headers=api.headers(request_id))
    assert response.status_code == 401 and response.json()["error"]["code"] == "ADMIN_AUTH_REQUIRED"
    api.http.cookies.set("ob_admin", "made-up-token")
    assert api.http.post("/api/admin/colors/image", content=b"x",
                         headers=api.headers(request_id)).status_code == 401


def test_customer_sign_in_does_not_open_the_admin(api, mailbox):
    api.post("/api/auth/request-code", {"email": EMAIL})
    secret = mailbox[-1][2].split("code is ")[1][:6]
    assert api.post("/api/auth/verify-code", {"email": EMAIL, "code": secret}).status_code == 200
    assert api.get("/api/admin/products").status_code == 401


def test_sign_in_and_out(owner):
    wrong = owner.post("/api/admin/auth/login", {"email": EMAIL, "password": "nope nope nope"})
    unknown = owner.post("/api/admin/auth/login", {"email": "who@example.com", "password": PASSWORD})
    assert code(wrong) == code(unknown) == "ADMIN_LOGIN_FAILED"
    assert wrong.plain["error"]["reason"] == unknown.plain["error"]["reason"]

    good = owner.post("/api/admin/auth/login", {"email": EMAIL.upper(), "password": PASSWORD})
    cookie = good.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=strict" in cookie and "path=/api/admin" in cookie
    assert owner.get("/api/admin/auth/me").plain["admin"]["email"] == EMAIL
    token = owner.http.cookies.get("ob_admin")
    owner.post("/api/admin/auth/logout")
    owner.http.cookies.set("ob_admin", token)   # a stolen copy is dead after sign-out
    assert owner.get("/api/admin/auth/me").status_code == 401


def test_password_guessing_is_limited(owner):
    for _ in range(5):
        owner.post("/api/admin/auth/login", {"email": EMAIL, "password": "wrong password here"})
    blocked = owner.post("/api/admin/auth/login", {"email": EMAIL, "password": PASSWORD})
    assert blocked.status_code == 429 and code(blocked) == "TOO_MANY_LOGINS"


def test_expired_session_is_refused(admin, db_run):
    db_run(update(AdminSession).values(expires_at=datetime(2020, 1, 1)))
    assert admin.get("/api/admin/products").status_code == 401


# ---------- products, prices, photos

def test_a_new_product_stays_hidden_until_published(admin):
    product = new_product(admin)
    assert product["slug"] == "deep-hoodie" and product["is_published"] is False
    assert new_product(admin)["slug"] == "deep-hoodie-2"

    early = admin.post("/api/admin/products/publish", {"id": product["id"], "published": True})
    assert early.status_code == 422 and "photo" in early.plain["error"]["reason"]
    product = add_color(admin, product["id"])
    assert admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).status_code == 404

    color_id = product["colors"][0]["id"]
    admin.post("/api/admin/colors/image", {"color_id": color_id, "view": "front", "data": photo()})
    assert admin.post("/api/catalog/list", {"q": "hoodie"}).plain["total"] == 0   # still hidden
    admin.post("/api/admin/products/publish", {"id": product["id"], "published": True})

    listing = admin.post("/api/catalog/list", {}).plain
    assert listing["total"] == 4 and listing["items"][0]["name"] == "Deep Hoodie"   # newest first
    assert listing["items"][0]["price"] == "800.00"
    assert "Hoodies" in [c["name"] for c in listing["facets"]["categories"]]
    shown = admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain
    assert shown["colorways"][0]["image_front"].startswith("/uploads/products/")


def test_hiding_removes_it_from_shop_and_cart(admin):
    product = live_product(admin)
    variant = admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain["colorways"][0]["variants"][0]
    admin.post("/api/admin/products/publish", {"id": product["id"], "published": False})
    assert admin.post("/api/catalog/list", {"q": "hoodie"}).plain["total"] == 0
    quote = admin.post("/api/cart/quote", {"items": [{"variant_id": variant["id"], "quantity": 1}]}).plain
    assert quote["can_checkout"] is False and quote["missing_variant_ids"] == [variant["id"]]


def test_price_changes_reach_the_store_and_old_totals_are_refused(admin):
    product = live_product(admin)
    variant = admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain["colorways"][0]["variants"][0]
    admin.post("/api/admin/products/save",
               {"id": product["id"], "name": "Deep Hoodie", "category": "Hoodies", "price": "950.50"})
    assert admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain["price"] == "950.50"
    stale = order_for(admin, variant["id"], expected_total="800.00")
    assert stale.status_code == 409 and code(stale) == "PRICE_CHANGED"
    assert order_for(admin, variant["id"], expected_total="950.50").status_code == 200


@pytest.mark.parametrize("price", ["0", "-5", "12.345", "abc", "99999999"])
def test_bad_prices_are_explained(admin, price):
    response = admin.post("/api/admin/products/save",
                          {"name": "Tee", "category": "Tees", "price": price})
    assert response.status_code == 422 and "price" in response.plain["error"]["fields"]


def test_published_product_cannot_lose_its_price(admin):
    product = live_product(admin)
    response = admin.post("/api/admin/products/save",
                          {"id": product["id"], "name": "Deep Hoodie", "category": "Hoodies"})
    assert code(response) == "PRICE_REQUIRED"


def test_size_chart_and_texts_are_saved(admin):
    product = new_product(admin, details=["Heavy cotton"], size_fit="Boxy", care="Cold wash",
                          size_chart={"m": {"chest": "60", "length": 70.5}, "L": {}})
    assert product["size_chart"] == {"M": {"chest": 60.0, "length": 70.5}}
    assert product["details"] == ["Heavy cotton"] and product["care"] == "Cold wash"


def test_uploaded_photos_are_cleaned_and_resized(admin):
    product = add_color(admin, new_product(admin)["id"])
    exif = Image.Exif()
    exif[0x010F] = "SecretCameraMaker"
    response = admin.post("/api/admin/colors/image", {
        "color_id": product["colors"][0]["id"], "view": "back", "data": photo((2000, 2500), exif=exif)})
    base = response.plain["product"]["colors"][0]["image_back"]
    for width in (900, 450):
        served = admin.http.get(f"{base}-{width}.webp")
        assert served.status_code == 200 and b"SecretCameraMaker" not in served.content
        image = Image.open(BytesIO(served.content))
        assert image.format == "WEBP" and image.width == width


def test_transparency_survives(admin):
    product = add_color(admin, new_product(admin)["id"])
    response = admin.post("/api/admin/colors/image", {
        "color_id": product["colors"][0]["id"], "view": "front",
        "data": photo(fmt="PNG", mode="RGBA", color="#7b5aa700")})   # a cut-out photo
    base = response.plain["product"]["colors"][0]["image_front"]
    assert Image.open(BytesIO(admin.http.get(f"{base}-450.webp").content)).mode == "RGBA"


@pytest.mark.parametrize("data", [
    base64.b64encode(b"<svg onload=alert(1)></svg>").decode(),
    base64.b64encode(b"\x89PNG\r\n\x1a\n" + b"broken").decode(),
    "this is not base64 !!!",
    photo((100, 100)),                  # too small
    photo((8000, 6000), "PNG"),         # too many pixels
    photo(fmt="GIF"),
])
def test_bad_uploads_are_refused_with_a_reason(admin, data):
    product = add_color(admin, new_product(admin)["id"])
    before = uploaded_files()
    response = admin.post("/api/admin/colors/image",
                          {"color_id": product["colors"][0]["id"], "view": "front", "data": data})
    assert response.status_code == 422 and code(response) == "IMAGE_REJECTED", response.plain
    assert response.plain["error"]["reason"] and uploaded_files() == before


def test_big_photo_passes_but_other_requests_stay_small(admin):
    product = add_color(admin, new_product(admin)["id"])
    noise = BytesIO()
    Image.effect_noise((1200, 1200), 90).convert("RGB").save(noise, "PNG")
    assert noise.tell() > 1_000_000
    response = admin.post("/api/admin/colors/image", {
        "color_id": product["colors"][0]["id"], "view": "front",
        "data": base64.b64encode(noise.getvalue()).decode()})
    assert response.status_code == 200, response.plain
    huge = admin.http.post("/api/admin/products/save", content=b"x" * 70_000,
                           headers=admin.headers(str(uuid.uuid4())))
    assert huge.status_code == 413 and huge.json()["error"]["code"] == "REQUEST_TOO_LARGE"


def test_replaced_and_deleted_photos_are_removed_from_disk(admin):
    product = add_color(admin, new_product(admin)["id"])
    color_id = product["colors"][0]["id"]
    slot = {"color_id": color_id, "view": "front"}
    before = uploaded_files()
    admin.post("/api/admin/colors/image", {**slot, "data": photo()})
    first = uploaded_files() - before
    admin.post("/api/admin/colors/image", {**slot, "data": photo()})
    assert len(uploaded_files() - before) == 2 and not first & uploaded_files()
    admin.post("/api/admin/products/delete", {"id": product["id"]})
    assert uploaded_files() == before


def test_a_photo_on_an_old_order_is_kept(admin):
    product = live_product(admin)
    shown = admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain["colorways"][0]
    assert order_for(admin, shown["variants"][0]["id"]).status_code == 200
    admin.post("/api/admin/products/delete", {"id": product["id"]})
    assert admin.http.get(f"{shown['image_front']}-450.webp").status_code == 200


def test_storage_never_touches_other_files(tmp_path):
    for sneaky in ("/images/products/charcoal-front", "/uploads/products/../../app/main",
                   "/uploads/products/*", ""):
        storage.delete(sneaky)   # must be ignored, not raise or delete


# ---------- stock

def test_saving_a_color_does_not_overwrite_stock_sold_meanwhile(admin, http):
    product = live_product(admin, stock=5)
    color = product["colors"][0]
    variant = admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain["colorways"][0]["variants"][0]
    order_for(admin, variant["id"], quantity=2)   # stock is now 3, the open form still says 5

    form = {"id": color["id"], "product_id": product["id"], "color_name": "Sea Blue",
            "color_hex": "#000000"}
    untouched = admin.post("/api/admin/colors/save", {**form, "sizes": [
        {"size": "M", "stock": 5, "was": 5}, {"size": "L", "stock": None, "was": None}]})
    assert untouched.status_code == 200 and stock_of(http, color["id"]) == 3

    stale = admin.post("/api/admin/colors/save", {**form, "sizes": [{"size": "M", "stock": 10, "was": 5}]})
    assert code(stale) == "STOCK_CHANGED" and stock_of(http, color["id"]) == 3
    fresh = admin.post("/api/admin/colors/save", {**form, "sizes": [{"size": "M", "stock": 10, "was": 3}]})
    assert fresh.status_code == 200 and stock_of(http, color["id"]) == 10
    assert [s["size"] for s in fresh.plain["product"]["colors"][0]["sizes"]] == ["M"]   # L removed


def test_tracking_can_be_switched_on_and_off(admin, http):
    product = add_color(admin, new_product(admin)["id"], stock=None)
    color = product["colors"][0]
    form = {"id": color["id"], "product_id": product["id"], "color_name": "Sea Blue", "color_hex": "#000000"}
    for was, stock in ((None, 4), (4, None)):
        admin.post("/api/admin/colors/save", {**form, "sizes": [{"size": "M", "stock": stock, "was": was}]})
        assert stock_of(http, color["id"]) == stock


def test_sizes_are_listed_in_wearing_order(admin):
    product = new_product(admin)
    product = add_color(admin, product["id"], sizes=[{"size": s} for s in ("XL", "S", "one", "M")])
    assert [s["size"] for s in product["colors"][0]["sizes"]] == ["S", "M", "XL", "ONE"]


# ---------- orders and messages

def test_cancelling_an_order_returns_its_stock_once(admin, http):
    product = live_product(admin, stock=5)
    color_id = product["colors"][0]["id"]
    variant = admin.post("/api/catalog/product", {"slug": "deep-hoodie"}).plain["colorways"][0]["variants"][0]
    number = order_for(admin, variant["id"], quantity=2).plain["order"]["number"]
    assert stock_of(http, color_id) == 3

    listed = admin.post("/api/admin/orders/list", {"q": number}).plain
    assert listed["total"] == 1 and listed["orders"][0]["pieces"] == 2
    paid = admin.post("/api/admin/orders/action", {"number": number, "action": "mark_paid"})
    assert paid.plain["order"]["payment_status"] == "paid"
    cancelled = admin.post("/api/admin/orders/action", {"number": number, "action": "cancel"})
    assert cancelled.plain["order"]["fulfillment_status"] == "cancelled"
    assert cancelled.plain["order"]["payment_status"] == "void" and stock_of(http, color_id) == 5
    again = admin.post("/api/admin/orders/action", {"number": number, "action": "cancel"})
    assert code(again) == "ORDER_CANCELLED" and stock_of(http, color_id) == 5
    assert admin.post("/api/admin/orders/list", {"status": "cancelled"}).plain["total"] == 1
    assert admin.post("/api/admin/orders/list", {"status": "unfulfilled"}).plain["total"] == 0


def test_messages_are_listed(admin):
    admin.post("/api/contact", {"full_name": "Sam", "email": "sam@example.com", "subject": "Hello",
                                "message": "A question about sizing."})
    data = admin.post("/api/admin/messages/list", {}).plain
    assert data["total"] == 1 and data["messages"][0]["email"] == "sam@example.com"


def test_deleted_launch_product_does_not_come_back(admin, http):
    first = admin.get("/api/admin/products").plain["products"][0]
    admin.post("/api/admin/products/delete", {"id": first["id"]})
    from app.seed import seed_store
    http.portal.call(seed_store)   # what happens on every restart of the Docker container

    async def count():
        async with SessionLocal() as db:
            return len(list(await db.scalars(select(Product.id))))
    assert http.portal.call(count) == 0
