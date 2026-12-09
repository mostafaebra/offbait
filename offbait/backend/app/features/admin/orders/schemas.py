from typing import Annotated, Literal

from pydantic import Field, StringConstraints

from app.core.schemas import Input

Number = Annotated[str, StringConstraints(min_length=4, max_length=20)]


class ListIn(Input):
    status: Literal["all", "unfulfilled", "fulfilled", "cancelled"] = "all"
    q: Annotated[str, StringConstraints(max_length=60)] = ""
    page: int = Field(default=1, ge=1, le=10_000)


class NumberIn(Input):
    number: Number


class ActionIn(NumberIn):
    action: Literal["fulfil", "unfulfil", "mark_paid", "mark_unpaid", "cancel"]
