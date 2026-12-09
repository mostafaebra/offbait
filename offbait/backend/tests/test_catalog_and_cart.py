from sqlalchemy import update

from app.features.catalog.models import Product, Variant


def _list(api, **filters):
    return api.post("/api/catalog/list", filters).plain


def test_collection_and_filters(api):
    data = _list(api)
    assert data["total"] == 3 and len(data["items"]) == 3
    assert [c["count"] for c in data["facets"]["colors"]] == [1, 1, 1]
    assert data["facets"]["sizes"] == ["XS", "S", "M", "L", "XL"]
    assert _list(api, colors=["charcoal"], sizes=["M"])["total"] == 1
    assert _list(api, q="tee")["total"] == 3
    assert _list(api, q="hoodie")["total"] == 0
    assert _list(api, q="%")["total"] == 0          # not a wildcard
    assert _list(api, q="' OR 1=1 --")["total"] == 0
    assert len(_list(api, page_size=2, page=2)["items"]) == 1


def test_product_detail_and_missing_product(api):
    product = api.post("/api/catalog/product", {"slug": "washed-long-sleeve-tee"}).plain
    assert len(product["colorways"]) == 3 and product["price"] is None
    missing = api.post("/api/catalog/product", {"slug": "nope"})
    assert missing.status_code == 404 and missing.plain["error"]["reason"]


def _variant(api):
    product = api.post("/api/catalog/product", {"slug": "washed-long-sleeve-tee"}).plain
    return product["colorways"][0]["variants"][2]["id"]


def test_checkout_stays_closed_without_a_price(api):
    quote = api.post("/api/cart/quote", {"items": [{"variant_id": _variant(api), "quantity": 1}]}).plain
    assert quote["can_checkout"] is False and quote["total"] is None
    assert "price" in quote["blocker"]["reason"]


def test_prices_come_from_the_server(api, db_run):
    db_run(update(Product).values(price=450))
    item = {"variant_id": _variant(api), "quantity": 2}
    quote = api.post("/api/cart/quote", {"items": [item]}).plain
    assert quote["total"] == "900.00" and quote["can_checkout"]
    cheat = api.post("/api/cart/quote", {"items": [{**item, "unit_price": 1}]})
    assert cheat.status_code == 422


def test_sold_out(api, db_run):
    variant = _variant(api)
    db_run(update(Variant).where(Variant.id == variant).values(stock=0))
    quote = api.post("/api/cart/quote", {"items": [{"variant_id": variant, "quantity": 1}]}).plain
    assert quote["lines"][0]["problem"] == "sold_out"
