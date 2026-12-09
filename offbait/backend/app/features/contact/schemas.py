from typing import Annotated

from pydantic import EmailStr, StringConstraints

from app.core.schemas import Input, Name, ShortText


class ContactIn(Input):
    full_name: Name
    email: EmailStr
    subject: ShortText
    message: Annotated[str, StringConstraints(min_length=10, max_length=4000)]
