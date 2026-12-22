import logging

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.controllers.auth_controller import AuthController
from app.controllers.chat_controller import ChatController
from app.controllers.controlador_base import ControladorBase
from app.controllers.partido_controller import PartidoController
from app.controllers.sala_controller import SalaController
from app.controllers.salud_controller import SaludController
from app.controllers.usuario_controller import UsuarioController
from app.core.conexiones_chat import GestorConexiones
from app.core.config import Settings
from app.core.contrasenas import GestorContrasenas
from app.core.deps import Autenticador
from app.core.security import GestorTokens
from app.models.almacen import Almacen
from app.models.base_datos import ErrorBaseDatos

logger = logging.getLogger(__name__)


class Aplicacion:
    """
    Monta la API con las piezas que recibe y se las inyecta a los controladores.

    `main.py` le pasa las reales; las pruebas, las suyas.
    """

    def __init__(self, config: Settings, almacen: Almacen, contrasenas: GestorContrasenas) -> None:
        self._config = config
        self._almacen = almacen
        self._contrasenas = contrasenas
        self._tokens = GestorTokens(config)
        self._autenticador = Autenticador(self._tokens, almacen)

        self.api = FastAPI(title=config.APP_NAME, debug=config.DEBUG, version="0.1.0")
        self.api.state.autenticador = self._autenticador  # lo usa Depends(usuario_actual)
        self.api.add_exception_handler(ErrorBaseDatos, self._responder_error_bd)
        self._configurar_cors()
        for controlador in self._crear_controladores():
            self.api.include_router(controlador.router)

    def _configurar_cors(self) -> None:
        self.api.add_middleware(
            CORSMiddleware,
            allow_origins=[o.strip() for o in self._config.CORS_ORIGINS.split(",")],
            allow_credentials=True,
            allow_methods=["*"],
            allow_headers=["*"],
        )

    def _crear_controladores(self) -> list[ControladorBase]:
        return [
            SaludController(self._config.APP_NAME),
            AuthController(self._almacen, self._tokens, self._contrasenas),
            UsuarioController(self._almacen),
            PartidoController(self._almacen),
            SalaController(self._almacen),
            ChatController(self._almacen, self._autenticador, GestorConexiones()),
        ]

    @staticmethod
    def _responder_error_bd(request: Request, error: Exception) -> JSONResponse:
        """Respuesta genérica: el detalle va al registro, no al móvil."""
        logger.error("%s %s: %s", request.method, request.url.path, error)
        return JSONResponse({"detail": "No se pudo completar la operación. Inténtalo de nuevo."}, status_code=500)
