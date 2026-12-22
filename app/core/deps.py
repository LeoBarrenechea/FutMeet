from fastapi import Depends, HTTPException, Request, status
from fastapi.security import OAuth2PasswordBearer

from app.core.security import GestorTokens, TokenInvalido
from app.models.almacen import Almacen
from app.models.usuario_model import Usuario

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="auth/login")


class Autenticador:
    """Averigua a qué usuario pertenece un token de acceso."""

    def __init__(self, tokens: GestorTokens, almacen: Almacen) -> None:
        self._tokens = tokens
        self._almacen = almacen

    def identificar(self, token: str) -> Usuario | None:
        try:
            id_usuario = self._tokens.leer_id_usuario(token, GestorTokens.ACCESO)
        except TokenInvalido:
            return None
        with self._almacen.transaccion() as datos:
            return datos.usuarios.buscar_por_id(id_usuario)


class UsuarioActual:
    """
    Dependencia de FastAPI: `usuario: Usuario = Depends(usuario_actual)`.

    Las rutas se declaran antes de que exista la aplicación, así que toma el
    autenticador de la que atiende la petición (lo guarda ahí `Aplicacion`).
    """

    def __call__(self, request: Request, token: str = Depends(oauth2_scheme)) -> Usuario:
        usuario = request.app.state.autenticador.identificar(token)
        if usuario is None:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Credenciales inválidas",
                headers={"WWW-Authenticate": "Bearer"},
            )
        return usuario


usuario_actual = UsuarioActual()
