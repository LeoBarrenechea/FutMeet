from dataclasses import dataclass
from datetime import datetime
from typing import Optional

from app.models.modelo_base import ModeloBase


@dataclass
class Comentario(ModeloBase):
    """Mensaje del chat de una sala, con el nombre de su autor."""

    id_comentario: int
    id_sala: int
    id_usuario: int
    de_usuario: str
    de_comentario: str
    de_nombre: Optional[str] = None
    fe_creado: Optional[datetime] = None
