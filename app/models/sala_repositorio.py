from typing import Optional

from app.models.repositorio_base import RepositorioBase
from app.models.sala_model import Miembro, Sala


class SalaRepositorio(RepositorioBase[Sala]):
    entidad = Sala

    def buscar_por_partido(self, id_partido: int) -> Optional[Sala]:
        """Devuelve la sala con sus miembros."""
        sql = "SELECT * FROM fut_sala_partido WHERE id_partido = %(p)s AND fl_eliminado = 0"
        sala = self._buscar(sql, {'p': id_partido})
        if sala:
            sala.miembros = self._listar_miembros(sala.id_sala)
        return sala

    def abrir(self, id_partido: int) -> Sala:
        """Devuelve la sala del partido, creándola si no existe."""
        sala = self.buscar_por_partido(id_partido)
        if sala:
            return sala
        # Si otra petición la crea a la vez, LAST_INSERT_ID devuelve la que ya existe
        sql = (
            "INSERT INTO fut_sala_partido (id_partido) VALUES (%(p)s) "
            "ON DUPLICATE KEY UPDATE id_sala = LAST_INSERT_ID(id_sala)"
        )
        return Sala(id_sala=self._conexion.insertar(sql, {'p': id_partido}), id_partido=id_partido)

    def unir(self, sala: Sala, id_usuario: int) -> None:
        # Idempotente: si ya existe, lo reactiva
        sql = (
            "INSERT INTO fut_sala_usuario (id_sala, id_usuario) "
            "VALUES (%(s)s, %(u)s) "
            "ON DUPLICATE KEY UPDATE fl_eliminado = 0"
        )
        self._conexion.modificar(sql, {'s': sala.id_sala, 'u': id_usuario})
        sala.miembros = self._listar_miembros(sala.id_sala)

    def _listar_miembros(self, id_sala: int) -> list[Miembro]:
        sql = (
            "SELECT su.id_usuario, u.de_usuario, u.de_nombre, su.fe_union "
            "FROM fut_sala_usuario su "
            "JOIN fut_usuario u ON u.id_usuario = su.id_usuario "
            "WHERE su.id_sala = %(s)s AND su.fl_eliminado = 0 "
            "ORDER BY su.fe_union ASC"
        )
        return [Miembro.desde_fila(fila) for fila in self._conexion.consultar(sql, {'s': id_sala})]
