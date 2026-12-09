from pydantic import Field

from app.core.schemas import Input


class ListIn(Input):
    page: int = Field(default=1, ge=1, le=10_000)
