from decimal import Decimal
from typing import Annotated, Literal

from pydantic import Field, StringConstraints

from app.core.schemas import Input

Term = Annotated[str, StringConstraints(max_length=60)]


class ListIn(Input):
    q: Term = ""
    categories: list[Term] = Field(default_factory=list, max_length=20)
    colors: list[Term] = Field(default_factory=list, max_length=20)
    sizes: list[Term] = Field(default_factory=list, max_length=10)
    price_from: Decimal | None = Field(default=None, ge=0, le=1_000_000)
    price_to: Decimal | None = Field(default=None, ge=0, le=1_000_000)
    sort: Literal["featured", "newest", "price-asc", "price-desc"] = "featured"
    page: int = Field(default=1, ge=1, le=1000)
    page_size: int = Field(default=24, ge=1, le=48)


class ProductIn(Input):
    slug: Annotated[str, StringConstraints(min_length=1, max_length=120)]
