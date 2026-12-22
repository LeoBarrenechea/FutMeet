from datetime import datetime, timedelta, timezone
from typing import Any

import jwt

from app.core.config import Settings, settings


class TokenInvalido(Exception):
    """El token está caducado, manipulado o incompleto."""


class TipoTokenIncorrecto(TokenInvalido):
    """El token es válido, pero no del tipo esperado (acceso o renovación)."""


class GestorTokens:
    """Crea y valida los tokens JWT de sesión."""

    ACCESO = "access"
    RENOVACION = "refresh"

    def __init__(self, config: Settings) -> None:
        self._secreto = config.JWT_SECRET
        self._algoritmo = config.JWT_ALGORITHM
        self._duracion = {
            self.ACCESO: timedelta(minutes=config.ACCESS_TOKEN_EXPIRE_MINUTES),
            self.RENOVACION: timedelta(days=config.REFRESH_TOKEN_EXPIRE_DAYS),
        }

    def crear(self, id_usuario: int, tipo: str) -> str:
        ahora = datetime.now(timezone.utc)
        payload: dict[str, Any] = {
            "sub": str(id_usuario),
            "iat": ahora,
            "exp": ahora + self._duracion[tipo],
            "type": tipo,
        }
        return jwt.encode(payload, self._secreto, algorithm=self._algoritmo)

    def leer_id_usuario(self, token: str, tipo: str) -> int:
        """Valida firma, caducidad y tipo, y devuelve el id. Lanza TokenInvalido."""
        try:
            payload = jwt.decode(token, self._secreto, algorithms=[self._algoritmo])
        except jwt.PyJWTError as error:
            raise TokenInvalido("Token inválido") from error
        if payload.get("type") != tipo:
            raise TipoTokenIncorrecto(f"El token no es de tipo {tipo}")
        try:
            return int(payload["sub"])
        except (KeyError, TypeError, ValueError) as error:
            raise TokenInvalido("Token sin usuario") from error


tokens = GestorTokens(settings)
