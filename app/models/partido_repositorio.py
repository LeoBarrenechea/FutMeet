from typing import Any, Optional

from app.models.partido_model import Partido
from app.models.repositorio_base import RepositorioBase


class PartidoRepositorio(RepositorioBase[Partido]):
    """Cada partido indica si está apuntado `yo`, el usuario que consulta."""

    entidad = Partido

    _SELECT = (
        "SELECT * FROM ("
        "SELECT p.*, EXISTS ("
        "SELECT 1 FROM fut_sala_partido s "
        "JOIN fut_sala_usuario su ON su.id_sala = s.id_sala "
        "WHERE s.id_partido = p.id_partido AND s.fl_eliminado = 0 "
        "AND su.id_usuario = %(yo)s AND su.fl_eliminado = 0"
        ") AS fl_apuntado "
        "FROM fut_partido p WHERE p.fl_eliminado = 0"
        ") AS partidos "
    )

    def listar(self, yo: int) -> list[Partido]:
        return self._listar(self._SELECT + "ORDER BY fe_creado DESC, id_partido DESC", {'yo': yo})

    def listar_por_creador(self, yo: int) -> list[Partido]:
        sql = self._SELECT + "WHERE id_usuario_creador = %(yo)s ORDER BY fe_creado DESC, id_partido DESC"
        return self._listar(sql, {'yo': yo})

    def listar_proximos(self, yo: int) -> list[Partido]:
        """Por jugar: los que tienen plazas y, aunque estén completos o cancelados, los míos."""
        sql = (
            self._SELECT + "WHERE fe_partido > UTC_TIMESTAMP() "
            "AND ((fe_cancelado IS NULL AND nm_plazas_libres > 0) "
            "OR fl_apuntado = 1 OR id_usuario_creador = %(yo)s) "
            "ORDER BY fe_partido, id_partido"
        )
        return self._listar(sql, {'yo': yo})

    def listar_jugados(self, yo: int) -> list[Partido]:
        sql = (
            self._SELECT + "WHERE fe_partido <= UTC_TIMESTAMP() "
            "AND fe_cancelado IS NULL AND fl_apuntado = 1 "
            "ORDER BY fe_partido DESC, id_partido DESC"
        )
        return self._listar(sql, {'yo': yo})

    def buscar_por_id(self, id_partido: int, yo: Optional[int] = None) -> Optional[Partido]:
        return self._buscar(self._SELECT + "WHERE id_partido = %(id)s", {'id': id_partido, 'yo': yo})

    def crear(self, id_usuario_creador: int, datos: dict[str, Any]) -> int:
        """Guarda el partido y devuelve su id."""
        sql = (
            "INSERT INTO fut_partido "
            "(id_usuario_creador, de_lugar, de_pais, fe_partido, nm_plazas_libres) "
            "VALUES "
            "(%(id_usuario_creador)s, %(de_lugar)s, %(de_pais)s, %(fe_partido)s, %(nm_plazas_libres)s)"
        )
        return self._conexion.insertar(sql, {
            'id_usuario_creador': id_usuario_creador,
            'de_lugar': datos['de_lugar'],
            'de_pais': datos.get('de_pais'),
            'fe_partido': datos['fe_partido'],
            'nm_plazas_libres': datos['nm_plazas_libres'],
        })
