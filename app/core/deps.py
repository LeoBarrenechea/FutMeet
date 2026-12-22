from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import GestorTokens, TokenInvalido, tokens
from app.models.usuario_model import Usuario

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


class Autenticador:
    """Averigua qué usuario hace la petición. Se usa con Depends(usuario_actual)."""

    def __init__(self, gestor: GestorTokens) -> None:
        self._tokens = gestor

    def __call__(self, token: str = Depends(oauth2_scheme)) -> Usuario:
        usuario = self.identificar(token)
        if usuario is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales inválidas",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return usuario

    def identificar(self, token: str) -> Usuario | None:
        """Usuario dueño del token de acceso, o None. También la usa el chat."""
        try:
            id_usuario = self._tokens.leer_id_usuario(token, GestorTokens.ACCESO)
        except TokenInvalido:
            return None
        return Usuario.buscar_por_id(id_usuario)


usuario_actual = Autenticador(tokens)
