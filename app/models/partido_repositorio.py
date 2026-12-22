from typing import Any, Optional

from app.models.base_datos import ErrorBaseDatos
from app.models.partido_model import Partido
from app.models.repositorio_base import RepositorioBase


class PartidoRepositorio(RepositorioBase[Partido]):
    entidad = Partido

    def listar(self) -> list[Partido]:
        return self._listar("SELECT * FROM fut_partido WHERE fl_eliminado = 0 ORDER BY fe_creado DESC")

    def listar_por_creador(self, id_usuario: int) -> list[Partido]:
        sql = (
            "SELECT * FROM fut_partido "
            "WHERE id_usuario_creador = %(id)s AND fl_eliminado = 0 "
            "ORDER BY fe_creado DESC"
        )
        return self._listar(sql, {'id': id_usuario})

    def buscar_por_id(self, id_partido: int) -> Optional[Partido]:
        sql = "SELECT * FROM fut_partido WHERE id_partido = %(id)s AND fl_eliminado = 0"
        return self._buscar(sql, {'id': id_partido})

    def crear(self, id_usuario_creador: int, datos: dict[str, Any]) -> Partido:
        sql = (
            "INSERT INTO fut_partido "
            "(id_usuario_creador, de_lugar, de_pais, fe_partido) "
            "VALUES "
            "(%(id_usuario_creador)s, %(de_lugar)s, %(de_pais)s, %(fe_partido)s)"
        )
        id_nuevo = self._conexion.insertar(sql, {
            'id_usuario_creador': id_usuario_creador,
            'de_lugar': datos['de_lugar'],
            'de_pais': datos.get('de_pais'),
            'fe_partido': datos.get('fe_partido'),
        })
        partido = self.buscar_por_id(id_nuevo)
        if partido is None:
            raise ErrorBaseDatos("No se encuentra el partido recién creado")
        return partido
