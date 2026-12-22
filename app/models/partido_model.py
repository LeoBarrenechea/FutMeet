from dataclasses import dataclass
from datetime import datetime
from typing import Any, Optional, Self

from app.models.modelo_base import ModeloBase
from app.models.sala_model import Sala


@dataclass
class Partido(ModeloBase):
    """Partido creado por un usuario."""

    id_partido: int
    id_usuario_creador: int
    de_lugar: str
    de_pais: Optional[str] = None
    fe_partido: Optional[datetime] = None
    fe_creado: Optional[datetime] = None

    @classmethod
    def listar(cls) -> list[Self]:
        return cls._consultar("SELECT * FROM fut_partido WHERE fl_eliminado = 0 ORDER BY fe_creado DESC")

    @classmethod
    def listar_por_creador(cls, id_usuario: int) -> list[Self]:
        sql = (
            "SELECT * FROM fut_partido "
            "WHERE id_usuario_creador = %(id)s AND fl_eliminado = 0 "
            "ORDER BY fe_creado DESC"
        )
        return cls._consultar(sql, {'id': id_usuario})

    @classmethod
    def buscar_por_id(cls, id_partido: int) -> Optional[Self]:
        sql = "SELECT * FROM fut_partido WHERE id_partido = %(id)s AND fl_eliminado = 0"
        return cls._consultar_uno(sql, {'id': id_partido})

    @classmethod
    def crear(cls, id_usuario_creador: int, datos: dict[str, Any]) -> Optional[Self]:
        """Guarda un partido y lo devuelve (None si falla)."""
        sql = (
            "INSERT INTO fut_partido "
            "(id_usuario_creador, de_lugar, de_pais, fe_partido) "
            "VALUES "
            "(%(id_usuario_creador)s, %(de_lugar)s, %(de_pais)s, %(fe_partido)s)"
        )
        id_nuevo = cls._insertar(sql, {
            'id_usuario_creador': id_usuario_creador,
            'de_lugar': datos['de_lugar'],
            'de_pais': datos.get('de_pais'),
            'fe_partido': datos.get('fe_partido'),
        })
        return cls.buscar_por_id(id_nuevo) if id_nuevo else None

    def abrir_sala(self) -> Optional[Sala]:
        """Devuelve la sala de este partido, creándola si no existe."""
        return Sala.buscar_por_partido(self.id_partido) or Sala.crear(self.id_partido)
