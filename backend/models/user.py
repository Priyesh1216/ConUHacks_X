from pydantic import BaseModel, EmailStr
from typing import Literal

class User(BaseModel):
    email: EmailStr
    password: str
    role: Literal["admin", "user"]
