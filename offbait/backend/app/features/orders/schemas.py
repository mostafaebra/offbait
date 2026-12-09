from decimal import Decimal
from typing import Annotated

from pydantic import EmailStr, Field, StringConstraints

from app.core.schemas import Input, Name, Phone, ShortText
from app.features.cart.schemas import CartItemIn


class CreateOrderIn(Input):
    idempotency_key: Annotated[str, StringConstraints(pattern=r"^[A-Za-z0-9-]{16,64}$")]
    items: list[CartItemIn] = Field(min_length=1, max_length=30)
    email: EmailStr
    full_name: Name
    phone: Phone
    street: ShortText
    city: Name
    country: Name = "Egypt"
    notes: Annotated[str, StringConstraints(max_length=500)] = ""
    save_address: bool = False
    expected_total: Decimal | None = None   # what the checkout page showed


class OrderDetailIn(Input):
    number: Annotated[str, StringConstraints(min_length=4, max_length=20)]
