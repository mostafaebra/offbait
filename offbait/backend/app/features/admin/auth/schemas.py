from pydantic import BaseModel, ConfigDict, EmailStr, Field

from app.core.schemas import Input


class LoginIn(Input):
    # Passwords are used exactly as typed (no trimming of spaces).
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=False)
    email: EmailStr
    password: str = Field(min_length=1, max_length=200)


class AdminOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    email: str
