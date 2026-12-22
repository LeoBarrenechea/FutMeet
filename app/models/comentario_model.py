from dataclasses import dataclass
from datetime import datetime
from typing import Any, ClassVar, Optional, Self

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

    _SELECT: ClassVar[str] = (
        "SELECT c.id_comentario, c.id_sala, c.id_usuario, c.de_comentario, c.fe_creado, "
        "u.de_usuario, u.de_nombre "
        "FROM fut_comentario_sala c "
        "JOIN fut_usuario u ON u.id_usuario = c.id_usuario "
    )

    @classmethod
    def buscar_por_id(cls, id_comentario: int) -> Optional[Self]:
        return cls._consultar_uno(cls._SELECT + "WHERE c.id_comentario = %(id)s", {'id': id_comentario})

    @classmethod
    def listar_por_sala(
        cls,
        id_sala: int,
        limit: int = 50,
        before_id: Optional[int] = None,
    ) -> list[Self]:
        """Devuelve mensajes en orden ascendente. Con `before_id` pagina hacia atrás."""
        params: dict[str, Any] = {'s': id_sala, 'lim': limit}
        filtro = "WHERE c.id_sala = %(s)s "
        if before_id is not None:
            filtro += "AND c.id_comentario < %(before)s "
            params['before'] = before_id
        # Traemos los más recientes y luego invertimos a ascendente
        sql = cls._SELECT + filtro + "ORDER BY c.id_comentario DESC LIMIT %(lim)s"
        return list(reversed(cls._consultar(sql, params)))

    @classmethod
    def crear(cls, id_sala: int, id_usuario: int, texto: str) -> Optional[Self]:
        sql = (
            "INSERT INTO fut_comentario_sala (id_sala, id_usuario, de_comentario) "
            "VALUES (%(s)s, %(u)s, %(t)s)"
        )
        id_nuevo = cls._insertar(sql, {'s': id_sala, 'u': id_usuario, 't': texto})
        return cls.buscar_por_id(id_nuevo) if id_nuevo else None
