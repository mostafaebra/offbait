from pydantic import Field

from app.core.schemas import Input


class CartItemIn(Input):
    variant_id: int = Field(ge=1)
    quantity: int = Field(ge=1, le=10)


class QuoteIn(Input):
    items: list[CartItemIn] = Field(max_length=30)
