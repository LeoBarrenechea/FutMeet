import bcrypt


class GestorContrasenas:
    """Hash y comprobación de contraseñas con bcrypt."""

    # Más rondas es más seguro pero más lento
    RONDAS = 12

    @classmethod
    def hashear(cls, contrasena: str) -> str:
        """Devuelve el hash como texto. ValueError si la contraseña está vacía."""
        if not contrasena or not isinstance(contrasena, str):
            raise ValueError("La contraseña debe ser una cadena de texto no vacía")
        salt = bcrypt.gensalt(rounds=cls.RONDAS)
        return bcrypt.hashpw(contrasena.encode('utf-8'), salt).decode('utf-8')

    @staticmethod
    def comprobar(contrasena: str, hash_guardado: str) -> bool:
        """True si la contraseña corresponde al hash."""
        if not contrasena or not hash_guardado:
            return False
        try:
            return bcrypt.checkpw(contrasena.encode('utf-8'), hash_guardado.encode('utf-8'))
        except (ValueError, TypeError):
            # Hash inválido o corrupto
            return False
