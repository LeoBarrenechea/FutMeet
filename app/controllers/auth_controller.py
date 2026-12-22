from fastapi import HTTPException, status

from app.controllers.controlador_base import ControladorBase
from app.core.security import GestorTokens, TipoTokenIncorrecto, TokenInvalido
from app.models.usuario_model import Usuario
from app.views.auth_view import LoginRequest, RefreshRequest, Token
from app.views.usuario_view import UsuarioCreate, UsuarioOut


class AuthController(ControladorBase):
    prefijo = "/auth"
    etiqueta = "auth"

    def __init__(self, tokens: GestorTokens) -> None:
        self._tokens = tokens
        super().__init__()

    def _registrar_rutas(self) -> None:
        self.router.post("/register", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)(self.register)
        self.router.post("/login", response_model=Token)(self.login)
        self.router.post("/refresh", response_model=Token)(self.refresh)

    def register(self, datos: UsuarioCreate):
        if Usuario.buscar_por_email(datos.de_email):
            raise HTTPException(status.HTTP_409_CONFLICT, "El email ya está registrado")
        if Usuario.buscar_por_usuario(datos.de_usuario):
            raise HTTPException(status.HTTP_409_CONFLICT, "El nombre de usuario ya existe")

        usuario = Usuario.registrar(datos.model_dump(mode="json"))
        if usuario is None:
            raise HTTPException(status.HTTP_500_INTERNAL_SERVER_ERROR, "No se pudo crear el usuario")
        return usuario

    def login(self, datos: LoginRequest):
        usuario = Usuario.autenticar(datos.email, datos.contrasena)
        if usuario is None:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Email o contraseña incorrectos")
        return self._abrir_sesion(usuario.id_usuario)

    def refresh(self, datos: RefreshRequest):
        try:
            id_usuario = self._tokens.leer_id_usuario(datos.refresh_token, GestorTokens.RENOVACION)
        except TipoTokenIncorrecto as error:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, str(error))
        except TokenInvalido:
            raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Refresh token inválido")
        return self._abrir_sesion(id_usuario)

    def _abrir_sesion(self, id_usuario: int) -> Token:
        return Token(
            access_token=self._tokens.crear(id_usuario, GestorTokens.ACCESO),
            refresh_token=self._tokens.crear(id_usuario, GestorTokens.RENOVACION),
        )
