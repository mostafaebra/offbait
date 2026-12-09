from decimal import Decimal
from typing import Annotated, Literal

from pydantic import Field, StringConstraints, field_validator

from app.core.schemas import Input

MAX_IMAGE_BYTES = 6 * 1024 * 1024

Price = Annotated[Decimal, Field(gt=0, le=1_000_000, decimal_places=2)]
Size = Annotated[str, StringConstraints(min_length=1, max_length=8, to_upper=True)]
Line = Annotated[str, StringConstraints(min_length=1, max_length=200)]
Paragraph = Annotated[str, StringConstraints(max_length=1000)]
Measure = Annotated[Decimal, Field(gt=0, le=300, decimal_places=1)]
Id = Annotated[int, Field(ge=1)]


class IdIn(Input):
    id: Id


class SizeChartRow(Input):
    chest: Measure | None = None
    length: Measure | None = None
    shoulder: Measure | None = None
    sleeve: Measure | None = None


class ProductIn(Input):
    id: Id | None = None
    name: Annotated[str, StringConstraints(min_length=2, max_length=160)]
    category: Annotated[str, StringConstraints(min_length=2, max_length=60)]
    price: Price | None = None
    description: Annotated[str, StringConstraints(max_length=2000)] = ""
    details: list[Line] = Field(default_factory=list, max_length=12)
    size_fit: Paragraph = ""
    care: Paragraph = ""
    size_chart: dict[Size, SizeChartRow] = Field(default_factory=dict, max_length=20)


class PublishIn(Input):
    id: Id
    published: bool


class SizeIn(Input):
    size: Size
    stock: int | None = Field(default=None, ge=0, le=100_000)  # None = not tracked
    was: int | None = None   # the stock shown when the form was opened


class ColorIn(Input):
    id: Id | None = None
    product_id: Id
    color_name: Annotated[str, StringConstraints(min_length=2, max_length=60)]
    color_hex: Annotated[str, StringConstraints(pattern=r"^#[0-9A-Fa-f]{6}$")]
    is_new: bool = False
    sizes: list[SizeIn] = Field(min_length=1, max_length=12)

    @field_validator("sizes")
    @classmethod
    def no_repeats(cls, sizes):
        if len({s.size for s in sizes}) != len(sizes):
            raise ValueError("a size is listed twice")
        return sizes


class ImageSlotIn(Input):
    color_id: Id
    view: Literal["front", "back"]


class ImageUploadIn(ImageSlotIn):
    data: str = Field(min_length=1, max_length=MAX_IMAGE_BYTES * 4 // 3 + 4)  # base64
