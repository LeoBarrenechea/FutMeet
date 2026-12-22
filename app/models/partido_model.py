from dataclasses import dataclass
from datetime import datetime
from typing import Optional

from app.models.modelo_base import ModeloBase


@dataclass
class Partido(ModeloBase):
    """Partido creado por un usuario."""

    id_partido: int
    id_usuario_creador: int
    de_lugar: str
    de_pais: Optional[str] = None
    fe_partido: Optional[datetime] = None
    fe_creado: Optional[datetime] = None
