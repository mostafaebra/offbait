from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ConfigDict, PlainSerializer, StringConstraints


class Input(BaseModel):
    """Base class for request bodies: unknown fields are rejected, strings are trimmed."""

    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


UtcDateTime = Annotated[datetime, PlainSerializer(lambda v: v.isoformat() + "Z", return_type=str)]
Name = Annotated[str, StringConstraints(min_length=2, max_length=120)]
Phone = Annotated[str, StringConstraints(pattern=r"^\+?[0-9 ()-]{7,20}$")]
ShortText = Annotated[str, StringConstraints(min_length=2, max_length=200)]
