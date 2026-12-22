from typing import Any, Optional

from app.models.base_datos import ErrorBaseDatos
from app.models.repositorio_base import RepositorioBase
from app.models.usuario_model import Usuario


class UsuarioRepositorio(RepositorioBase[Usuario]):
    entidad = Usuario

    def buscar_por_id(self, id_usuario: int) -> Optional[Usuario]:
        sql = "SELECT * FROM fut_usuario WHERE id_usuario = %(id)s AND fl_eliminado = 0"
        return self._buscar(sql, {'id': id_usuario})

    def buscar_por_email(self, email: str) -> Optional[Usuario]:
        sql = "SELECT * FROM fut_usuario WHERE de_email = %(email)s AND fl_eliminado = 0"
        return self._buscar(sql, {'email': email})

    def buscar_por_usuario(self, usuario: str) -> Optional[Usuario]:
        sql = "SELECT * FROM fut_usuario WHERE de_usuario = %(usuario)s AND fl_eliminado = 0"
        return self._buscar(sql, {'usuario': usuario})

    def crear(self, datos: dict[str, Any], hash_contrasena: str) -> Usuario:
        """Guarda el usuario. Lanza DatoDuplicado si el email o el usuario ya existen."""
        sql = (
            "INSERT INTO fut_usuario "
            "(de_usuario, de_nombre, de_apellido, de_email, de_contrasena, de_pos_fav, de_pais) "
            "VALUES "
            "(%(de_usuario)s, %(de_nombre)s, %(de_apellido)s, %(de_email)s, "
            "%(de_contrasena)s, %(de_pos_fav)s, %(de_pais)s)"
        )
        id_nuevo = self._conexion.insertar(sql, {
            'de_usuario': datos['de_usuario'],
            'de_nombre': datos.get('de_nombre'),
            'de_apellido': datos.get('de_apellido'),
            'de_email': datos['de_email'],
            'de_contrasena': hash_contrasena,
            'de_pos_fav': datos.get('de_pos_fav', 'todas'),
            'de_pais': datos.get('de_pais'),
        })
        usuario = self.buscar_por_id(id_nuevo)
        if usuario is None:
            raise ErrorBaseDatos("No se encuentra el usuario recién creado")
        return usuario

    def actualizar(self, usuario: Usuario, cambios: dict[str, Any]) -> None:
        """Aplica al usuario los cambios permitidos y los guarda."""
        permitidos = usuario.cambiar(cambios)
        if not permitidos:
            return
        # Los nombres de columna provienen de una whitelist, no de entrada del usuario
        sets = ", ".join(f"{campo} = %({campo})s" for campo in permitidos)
        sql = f"UPDATE fut_usuario SET {sets} WHERE id_usuario = %(id_usuario)s AND fl_eliminado = 0"
        self._conexion.modificar(sql, {**permitidos, 'id_usuario': usuario.id_usuario})
