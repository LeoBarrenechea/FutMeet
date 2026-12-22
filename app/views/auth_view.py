from pydantic import BaseModel, EmailStr


class LoginRequest(BaseModel):
    email: EmailStr
    contrasena: str


class RefreshRequest(BaseModel):
    refresh_token: str


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
