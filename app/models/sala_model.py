from dataclasses import dataclass
from datetime import datetime
from typing import Optional, Self

from app.models.base_datos import BaseDatos
from app.models.comentario_model import Comentario
from app.models.modelo_base import ModeloBase


@dataclass
class Miembro(ModeloBase):
    """Jugador que está en una sala."""

    id_usuario: int
    de_usuario: str
    de_nombre: Optional[str] = None
    fe_union: Optional[datetime] = None

    @classmethod
    def listar_por_sala(cls, id_sala: int) -> list[Self]:
        sql = (
            "SELECT su.id_usuario, u.de_usuario, u.de_nombre, su.fe_union "
            "FROM fut_sala_usuario su "
            "JOIN fut_usuario u ON u.id_usuario = su.id_usuario "
            "WHERE su.id_sala = %(s)s AND su.fl_eliminado = 0 "
            "ORDER BY su.fe_union ASC"
        )
        return cls._consultar(sql, {'s': id_sala})


@dataclass
class Sala(ModeloBase):
    """Sala de chat de un partido (1 sala por partido)."""

    id_sala: int
    id_partido: int

    @classmethod
    def buscar_por_partido(cls, id_partido: int) -> Optional[Self]:
        sql = "SELECT * FROM fut_sala_partido WHERE id_partido = %(p)s AND fl_eliminado = 0"
        return cls._consultar_uno(sql, {'p': id_partido})

    @classmethod
    def crear(cls, id_partido: int) -> Optional[Self]:
        cls._insertar("INSERT INTO fut_sala_partido (id_partido) VALUES (%(p)s)", {'p': id_partido})
        # Se relee aunque falle: otra petición pudo crearla a la vez
        return cls.buscar_por_partido(id_partido)

    @property
    def miembros(self) -> list[Miembro]:
        """Miembros actuales; consulta la BD cada vez que se pide."""
        return Miembro.listar_por_sala(self.id_sala)

    def unir(self, id_usuario: int) -> bool:
        # Idempotente: si ya existe, lo reactiva
        sql = (
            "INSERT INTO fut_sala_usuario (id_sala, id_usuario) "
            "VALUES (%(s)s, %(u)s) "
            "ON DUPLICATE KEY UPDATE fl_eliminado = 0"
        )
        return self._ejecutar(sql, {'s': self.id_sala, 'u': id_usuario})

    def tiene_miembro(self, id_usuario: int) -> bool:
        sql = (
            "SELECT 1 FROM fut_sala_usuario "
            "WHERE id_sala = %(s)s AND id_usuario = %(u)s AND fl_eliminado = 0"
        )
        with BaseDatos() as db:
            db.query(sql)
            return len(db.get({'s': self.id_sala, 'u': id_usuario})) > 0

    def historial(self, limit: int = 50, before_id: Optional[int] = None) -> list[Comentario]:
        return Comentario.listar_por_sala(self.id_sala, limit=limit, before_id=before_id)

    def publicar(self, id_usuario: int, texto: str) -> Optional[Comentario]:
        """Guarda un mensaje en esta sala y lo devuelve (None si falla)."""
        return Comentario.crear(self.id_sala, id_usuario, texto)
