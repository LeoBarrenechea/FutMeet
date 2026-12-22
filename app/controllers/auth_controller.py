from fastapi import HTTPException, status

from app.controllers.controlador_base import ControladorBase
from app.core.contrasenas import GestorContrasenas
from app.core.security import GestorTokens, TipoTokenIncorrecto, TokenInvalido
from app.models.almacen import Almacen
from app.models.base_datos import DatoDuplicado
from app.views.auth_view import LoginRequest, RefreshRequest, Token
from app.views.usuario_view import UsuarioCreate, UsuarioOut


class AuthController(ControladorBase):
    prefijo = "/auth"
    etiqueta = "auth"

    def __init__(self, almacen: Almacen, tokens: GestorTokens, contrasenas: GestorContrasenas) -> None:
        self._almacen = almacen
        self._contrasenas = contrasenas
        self._tokens = tokens
        super().__init__()

    def _registrar_rutas(self) -> None:
        self.router.post("/register", response_model=UsuarioOut, status_code=status.HTTP_201_CREATED)(self.register)
        self.router.post("/login", response_model=Token)(self.login)
        self.router.post("/refresh", response_model=Token)(self.refresh)

    def register(self, datos: UsuarioCreate):
        # El hash es lento: se calcula antes para no ocupar una conexión mientras tanto
        hash_contrasena = self._contrasenas.hashear(datos.de_contrasena)
        try:
            with self._almacen.transaccion() as bd:
                if bd.usuarios.buscar_por_email(datos.de_email):
                    raise HTTPException(status.HTTP_409_CONFLICT, "El email ya está registrado")
                if bd.usuarios.buscar_por_usuario(datos.de_usuario):
                    raise HTTPException(status.HTTP_409_CONFLICT, "El nombre de usuario ya existe")
                return bd.usuarios.crear(datos.model_dump(mode="json"), hash_contrasena)
        except DatoDuplicado:
            # Dos registros iguales a la vez: ambos pasan las comprobaciones, pero la BD solo admite uno
            raise HTTPException(status.HTTP_409_CONFLICT, "El email o el nombre de usuario ya existe")

    def login(self, datos: LoginRequest):
        with self._almacen.transaccion() as bd:
            usuario = bd.usuarios.buscar_por_email(datos.email)
        if usuario is None or not self._contrasenas.comprobar(datos.contrasena, usuario.de_contrasena):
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
