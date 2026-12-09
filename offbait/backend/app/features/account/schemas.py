from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field, StringConstraints

from app.core.schemas import Input, Name, Phone, ShortText


class ProfileIn(Input):
    first_name: Annotated[str, StringConstraints(max_length=80)]


class AddressIn(Input):
    id: int | None = Field(default=None, ge=1)
    full_name: Name
    phone: Phone
    street: ShortText
    city: Name
    country: Name = "Egypt"
    is_default: bool = False


class AddressIdIn(Input):
    id: int = Field(ge=1)


class AddressOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    full_name: str
    phone: str
    street: str
    city: str
    country: str
    is_default: bool
