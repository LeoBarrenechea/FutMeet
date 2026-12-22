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
    fe_partido: datetime  # en UTC
    nm_plazas_libres: int  # por cubrir ahora; no cuenta al creador
    de_pais: Optional[str] = None
    fe_cancelado: Optional[datetime] = None  # en UTC; vacío si sigue en pie
    fl_apuntado: bool = False  # si lo está quien consulta
    fe_creado: Optional[datetime] = None
