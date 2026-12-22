from datetime import datetime
from typing import Optional

from pydantic import BaseModel, Field


class PartidoCreate(BaseModel):
    de_lugar: str = Field(min_length=1, max_length=250)
    de_pais: Optional[str] = Field(default=None, max_length=50)
    fe_partido: Optional[datetime] = None


class PartidoOut(BaseModel):
    id_partido: int
    id_usuario_creador: int
    de_lugar: str
    de_pais: Optional[str] = None
    fe_partido: Optional[datetime] = None
    fe_creado: Optional[datetime] = None

    model_config = {"from_attributes": True}
