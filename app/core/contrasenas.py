import bcrypt


class GestorContrasenas:
    """Hash y comprobación de contraseñas con bcrypt."""

    def __init__(self, rondas: int = 12) -> None:
        # Más rondas es más seguro pero más lento
        self._rondas = rondas

    def hashear(self, contrasena: str) -> str:
        """Devuelve el hash como texto. ValueError si la contraseña está vacía."""
        if not contrasena or not isinstance(contrasena, str):
            raise ValueError("La contraseña debe ser una cadena de texto no vacía")
        salt = bcrypt.gensalt(rounds=self._rondas)
        return bcrypt.hashpw(contrasena.encode('utf-8'), salt).decode('utf-8')

    def comprobar(self, contrasena: str, hash_guardado: str) -> bool:
        """True si la contraseña corresponde al hash."""
        if not contrasena or not hash_guardado:
            return False
        try:
            return bcrypt.checkpw(contrasena.encode('utf-8'), hash_guardado.encode('utf-8'))
        except (ValueError, TypeError):
            # Hash inválido o corrupto
            return False
