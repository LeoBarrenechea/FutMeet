from typing import Optional

from pydantic import BaseModel, Field

from app.views.fechas import FechaEntrada, FechaSalida


class PartidoCreate(BaseModel):
    de_lugar: str = Field(min_length=1, max_length=250)
    de_pais: Optional[str] = Field(default=None, max_length=50)
    fe_partido: Optional[FechaEntrada] = None


class PartidoOut(BaseModel):
    id_partido: int
    id_usuario_creador: int
    de_lugar: str
    de_pais: Optional[str] = None
    fe_partido: Optional[FechaSalida] = None
    fe_creado: Optional[FechaSalida] = None

    model_config = {"from_attributes": True}
