from typing import Optional

from pydantic import BaseModel, Field

from app.views.fechas import FechaSalida


class MiembroOut(BaseModel):
    id_usuario: int
    de_usuario: str
    de_nombre: Optional[str] = None
    fe_union: Optional[FechaSalida] = None

    model_config = {"from_attributes": True}


class SalaOut(BaseModel):
    id_sala: int
    id_partido: int
    miembros: list[MiembroOut] = []

    model_config = {"from_attributes": True}


class ComentarioIn(BaseModel):
    de_comentario: str = Field(min_length=1, max_length=300)


class ComentarioOut(BaseModel):
    id_comentario: int
    id_sala: int
    id_usuario: int
    de_usuario: str
    de_nombre: Optional[str] = None
    de_comentario: str
    fe_creado: Optional[FechaSalida] = None

    model_config = {"from_attributes": True}
