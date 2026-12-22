from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional

from app.models.modelo_base import ModeloBase


@dataclass
class Miembro(ModeloBase):
    """Jugador que está en una sala."""

    id_usuario: int
    de_usuario: str
    de_nombre: Optional[str] = None
    fe_union: Optional[datetime] = None


@dataclass
class Sala(ModeloBase):
    """Sala de chat de un partido (1 sala por partido), con sus miembros."""

    id_sala: int
    id_partido: int
    miembros: list[Miembro] = field(default_factory=list)

    def tiene_miembro(self, id_usuario: int) -> bool:
        return any(miembro.id_usuario == id_usuario for miembro in self.miembros)
