from enum import Enum
from typing import Optional

from pydantic import BaseModel, EmailStr, Field


class Posicion(str, Enum):
    delantero = "delantero"
    medioCampo = "medioCampo"
    defensa = "defensa"
    portero = "portero"
    todas = "todas"


class UsuarioBase(BaseModel):
    de_usuario: str = Field(min_length=3, max_length=50)
    de_email: EmailStr
    de_nombre: Optional[str] = Field(default=None, max_length=50)
    de_apellido: Optional[str] = Field(default=None, max_length=50)
    de_pos_fav: Posicion = Posicion.todas
    de_pais: Optional[str] = Field(default=None, max_length=50)


class UsuarioCreate(UsuarioBase):
    # bcrypt trunca a 72 bytes; limitamos para evitar sorpresas
    de_contrasena: str = Field(min_length=8, max_length=72)


class UsuarioUpdate(BaseModel):
    de_nombre: Optional[str] = Field(default=None, max_length=50)
    de_apellido: Optional[str] = Field(default=None, max_length=50)
    de_pos_fav: Optional[Posicion] = None
    de_pais: Optional[str] = Field(default=None, max_length=50)


class UsuarioPublicoOut(BaseModel):
    """Lo que ven los demás jugadores: sin email."""

    id_usuario: int
    de_usuario: str
    de_nombre: Optional[str] = None
    de_apellido: Optional[str] = None
    de_pos_fav: str
    de_pais: Optional[str] = None

    model_config = {"from_attributes": True}


class UsuarioOut(UsuarioPublicoOut):
    """Lo que ve cada uno de su propia cuenta."""

    de_email: EmailStr
