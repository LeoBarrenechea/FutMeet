from dataclasses import dataclass, field
from typing import Any, ClassVar, Optional

from app.models.modelo_base import ModeloBase


@dataclass
class Usuario(ModeloBase):
    """Jugador registrado."""

    id_usuario: int
    de_usuario: str
    de_email: str
    de_pos_fav: str = 'todas'
    de_nombre: Optional[str] = None
    de_apellido: Optional[str] = None
    de_pais: Optional[str] = None
    # Hash: fuera de repr para que no acabe en un log. Las vistas tampoco lo incluyen.
    de_contrasena: str = field(default='', repr=False)

    # Campos que el propio usuario puede cambiar (whitelist)
    CAMPOS_EDITABLES: ClassVar[set[str]] = {'de_nombre', 'de_apellido', 'de_pos_fav', 'de_pais'}

    def cambiar(self, cambios: dict[str, Any]) -> dict[str, Any]:
        """Aplica los cambios permitidos y devuelve solo esos."""
        permitidos = {
            campo: valor
            for campo, valor in cambios.items()
            if campo in self.CAMPOS_EDITABLES and valor is not None
        }
        for campo, valor in permitidos.items():
            setattr(self, campo, valor)
        return permitidos
