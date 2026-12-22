from typing import Any, Optional

from app.models.base_datos import ErrorBaseDatos
from app.models.comentario_model import Comentario
from app.models.repositorio_base import RepositorioBase


class ComentarioRepositorio(RepositorioBase[Comentario]):
    entidad = Comentario

    _SELECT = (
        "SELECT c.id_comentario, c.id_sala, c.id_usuario, c.de_comentario, c.fe_creado, "
        "u.de_usuario, u.de_nombre "
        "FROM fut_comentario_sala c "
        "JOIN fut_usuario u ON u.id_usuario = c.id_usuario "
    )

    def listar_por_sala(
        self,
        id_sala: int,
        limit: int = 50,
        before_id: Optional[int] = None,
    ) -> list[Comentario]:
        """Devuelve mensajes en orden ascendente. Con `before_id` pagina hacia atrás."""
        params: dict[str, Any] = {'s': id_sala, 'lim': limit}
        filtro = "WHERE c.id_sala = %(s)s "
        if before_id is not None:
            filtro += "AND c.id_comentario < %(before)s "
            params['before'] = before_id
        # Traemos los más recientes y luego invertimos a ascendente
        sql = self._SELECT + filtro + "ORDER BY c.id_comentario DESC LIMIT %(lim)s"
        return list(reversed(self._listar(sql, params)))

    def crear(self, id_sala: int, id_usuario: int, texto: str) -> Comentario:
        sql = (
            "INSERT INTO fut_comentario_sala (id_sala, id_usuario, de_comentario) "
            "VALUES (%(s)s, %(u)s, %(t)s)"
        )
        id_nuevo = self._conexion.insertar(sql, {'s': id_sala, 'u': id_usuario, 't': texto})
        comentario = self._buscar(self._SELECT + "WHERE c.id_comentario = %(id)s", {'id': id_nuevo})
        if comentario is None:
            raise ErrorBaseDatos("No se encuentra el mensaje recién creado")
        return comentario
