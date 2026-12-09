import re
import uuid

from sqlalchemy import update

from app.features.catalog.models import Product, Variant


def sign_in(api, mailbox, email="sam@example.com"):
    assert api.post("/api/auth/request-code", {"email": email}).status_code == 200
    code = re.search(r"\d{6}", mailbox[-1][2]).group()
    response = api.post("/api/auth/verify-code", {"email": email, "code": code})
    assert response.status_code == 200, response.plain
    return response, code


def order_body(api, quantity=1, email="sam@example.com", key=None):
    product = api.post("/api/catalog/product", {"slug": "washed-long-sleeve-tee"}).plain
    return {"idempotency_key": key or str(uuid.uuid4()),
            "items": [{"variant_id": product["colorways"][0]["variants"][2]["id"], "quantity": quantity}],
            "email": email, "full_name": "Sam Test", "phone": "+20 100 000 0000",
            "street": "1 Test Street", "city": "Cairo"}


def test_invalid_email_explains_itself(api):
    response = api.post("/api/auth/request-code", {"email": "name@offbait"})
    assert response.status_code == 422
    assert response.plain["error"]["fields"]["email"] == "Please enter a valid email address."


def test_sign_in_and_out(api, mailbox):
    response, code = sign_in(api, mailbox)
    cookie = response.headers["set-cookie"].lower()
    assert "httponly" in cookie and "samesite=lax" in cookie
    assert api.get("/api/auth/me").plain["user"]["email"] == "sam@example.com"
    reuse = api.post("/api/auth/verify-code", {"email": "sam@example.com", "code": code})
    assert reuse.plain["error"]["code"] == "CODE_NOT_FOUND"
    api.post("/api/auth/logout")
    assert api.get("/api/auth/me").plain["user"] is None
    assert api.get("/api/orders/mine").status_code == 401


def test_code_guessing_is_limited(api, mailbox):
    api.post("/api/auth/request-code", {"email": "sam@example.com"})
    real = re.search(r"\d{6}", mailbox[-1][2]).group()
    wrong = "000000" if real != "000000" else "111111"
    codes = [api.post("/api/auth/verify-code", {"email": "sam@example.com", "code": wrong})
             .plain["error"]["code"] for _ in range(6)]
    assert codes == ["CODE_INCORRECT"] * 5 + ["TOO_MANY_ATTEMPTS"]
    late = api.post("/api/auth/verify-code", {"email": "sam@example.com", "code": real})
    assert late.status_code == 400


def test_code_requests_are_limited(api, mailbox):
    statuses = [api.post("/api/auth/request-code", {"email": "sam@example.com"}).status_code
                for _ in range(4)]
    assert statuses == [200, 200, 200, 429]


def test_order_once_even_if_sent_twice(api, db_run):
    db_run(update(Product).values(price=450))
    db_run(update(Variant).values(stock=3))
    body = order_body(api, quantity=2)
    first = api.post("/api/orders/create", body)
    second = api.post("/api/orders/create", body)
    assert first.status_code == 200, first.plain
    assert first.plain["order"]["number"] == second.plain["order"]["number"]
    assert first.plain["order"]["total"] == "900.00"
    more = api.post("/api/orders/create", order_body(api, quantity=2))
    assert more.status_code == 409 and "stock" in more.plain["error"]["message"].lower()


def test_customers_only_see_their_own_data(api, mailbox, db_run):
    db_run(update(Product).values(price=450))
    guest = api.post("/api/orders/create", order_body(api)).plain["order"]

    sign_in(api, mailbox)
    assert [o["number"] for o in api.get("/api/orders/mine").plain["orders"]] == [guest["number"]]
    saved = api.post("/api/account/addresses", {
        "full_name": "Sam Test", "phone": "01000000000", "street": "1 Test Street", "city": "Cairo"})
    address_id = saved.plain["addresses"][0]["id"]
    assert saved.plain["addresses"][0]["is_default"] is True

    api.post("/api/auth/logout")
    api.http.cookies.clear()
    sign_in(api, mailbox, "other@example.com")
    assert api.get("/api/orders/mine").plain["orders"] == []
    assert api.post("/api/orders/detail", {"number": guest["number"]}).status_code == 404
    assert api.post("/api/account/addresses/delete", {"id": address_id}).status_code == 404
    overview = api.get("/api/account/overview").plain
    assert overview["default_address"] is None and overview["recent_orders"] == []


def test_contact_form_and_limit(api):
    message = {"full_name": "Sam Test", "email": "sam@example.com", "subject": "Sizing",
               "message": "Does the tee run large?"}
    statuses = [api.post("/api/contact", message).status_code for _ in range(6)]
    assert statuses == [200] * 5 + [429]
    short = api.post("/api/contact", {**message, "message": "hi"})
    assert short.plain["error"]["fields"]["message"] == "Use at least 10 characters."
