from dataclasses import dataclass, field
from typing import Any, ClassVar, Optional, Self

from app.core.contrasenas import GestorContrasenas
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

    # Columnas seguras para actualización parcial (whitelist)
    _CAMPOS_ACTUALIZABLES: ClassVar[set[str]] = {'de_nombre', 'de_apellido', 'de_pos_fav', 'de_pais'}

    # --- Búsquedas ---
    @classmethod
    def buscar_por_id(cls, id_usuario: int) -> Optional[Self]:
        sql = "SELECT * FROM fut_usuario WHERE id_usuario = %(id)s AND fl_eliminado = 0"
        return cls._consultar_uno(sql, {'id': id_usuario})

    @classmethod
    def buscar_por_email(cls, email: str) -> Optional[Self]:
        sql = "SELECT * FROM fut_usuario WHERE de_email = %(email)s AND fl_eliminado = 0"
        return cls._consultar_uno(sql, {'email': email})

    @classmethod
    def buscar_por_usuario(cls, usuario: str) -> Optional[Self]:
        sql = "SELECT * FROM fut_usuario WHERE de_usuario = %(usuario)s AND fl_eliminado = 0"
        return cls._consultar_uno(sql, {'usuario': usuario})

    # --- Alta y acceso ---
    @classmethod
    def registrar(cls, datos: dict[str, Any]) -> Optional[Self]:
        """Hashea la contraseña, guarda el usuario y lo devuelve (None si falla)."""
        sql = (
            "INSERT INTO fut_usuario "
            "(de_usuario, de_nombre, de_apellido, de_email, de_contrasena, de_pos_fav, de_pais) "
            "VALUES "
            "(%(de_usuario)s, %(de_nombre)s, %(de_apellido)s, %(de_email)s, "
            "%(de_contrasena)s, %(de_pos_fav)s, %(de_pais)s)"
        )
        id_nuevo = cls._insertar(sql, {
            'de_usuario': datos['de_usuario'],
            'de_nombre': datos.get('de_nombre'),
            'de_apellido': datos.get('de_apellido'),
            'de_email': datos['de_email'],
            'de_contrasena': GestorContrasenas.hashear(datos['de_contrasena']),
            'de_pos_fav': datos.get('de_pos_fav', 'todas'),
            'de_pais': datos.get('de_pais'),
        })
        return cls.buscar_por_id(id_nuevo) if id_nuevo else None

    @classmethod
    def autenticar(cls, email: str, contrasena: str) -> Optional[Self]:
        """Devuelve el usuario si el email y la contraseña son correctos."""
        usuario = cls.buscar_por_email(email)
        return usuario if usuario and usuario.tiene_contrasena(contrasena) else None

    def tiene_contrasena(self, contrasena: str) -> bool:
        return GestorContrasenas.comprobar(contrasena, self.de_contrasena)

    # --- Cambios ---
    def actualizar(self, cambios: dict[str, Any]) -> bool:
        """Guarda los campos permitidos de este usuario."""
        sets = {
            campo: valor
            for campo, valor in cambios.items()
            if campo in self._CAMPOS_ACTUALIZABLES and valor is not None
        }
        if not sets:
            return False

        # Los nombres de columna provienen de una whitelist, no de entrada del usuario
        set_sql = ", ".join(f"{campo} = %({campo})s" for campo in sets)
        sql = f"UPDATE fut_usuario SET {set_sql} WHERE id_usuario = %(id_usuario)s AND fl_eliminado = 0"
        if not self._ejecutar(sql, {**sets, 'id_usuario': self.id_usuario}):
            return False
        for campo, valor in sets.items():
            setattr(self, campo, valor)
        return True
