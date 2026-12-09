from typing import Annotated

from pydantic import BaseModel, ConfigDict, EmailStr, StringConstraints

from app.core.schemas import Input


class RequestCodeIn(Input):
    email: EmailStr


class VerifyCodeIn(Input):
    email: EmailStr
    code: Annotated[str, StringConstraints(pattern=r"^\d{6}$")]


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    email: str
    first_name: str
