from typing import Any, Optional

from app.models.base_datos import Conexion
from app.models.modelo_base import ModeloBase


class RepositorioBase[Entidad: ModeloBase]:
    """
    Clase padre de los repositorios: guardan y buscan entidades.

    Reciben la conexión, así que varios repositorios pueden compartir la misma
    transacción. Cada hija indica su entidad y aporta su SQL.
    """

    entidad: type[Entidad]

    def __init__(self, conexion: Conexion) -> None:
        self._conexion = conexion

    def _listar(self, sql: str, params: Optional[dict[str, Any]] = None) -> list[Entidad]:
        return [self.entidad.desde_fila(fila) for fila in self._conexion.consultar(sql, params)]

    def _buscar(self, sql: str, params: dict[str, Any]) -> Optional[Entidad]:
        entidades = self._listar(sql, params)
        return entidades[0] if entidades else None
