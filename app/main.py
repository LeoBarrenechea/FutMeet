from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.controllers.auth_controller import AuthController
from app.controllers.chat_controller import ChatController
from app.controllers.controlador_base import ControladorBase
from app.controllers.partido_controller import PartidoController
from app.controllers.sala_controller import SalaController
from app.controllers.salud_controller import SaludController
from app.controllers.usuario_controller import UsuarioController
from app.core.conexiones_chat import GestorConexiones
from app.core.config import Settings, settings
from app.core.deps import usuario_actual
from app.core.security import tokens


class Aplicacion:
    """Monta la API: configuración, CORS y controladores."""

    def __init__(self, config: Settings) -> None:
        self._config = config
        self.api = FastAPI(title=config.APP_NAME, debug=config.DEBUG, version="0.1.0")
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
            AuthController(tokens),
            UsuarioController(),
            PartidoController(),
            SalaController(),
            ChatController(usuario_actual, GestorConexiones()),
        ]


app = Aplicacion(settings).api
