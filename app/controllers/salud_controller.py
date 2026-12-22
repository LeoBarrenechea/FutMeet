from app.controllers.controlador_base import ControladorBase


class SaludController(ControladorBase):
    """Estado del servicio."""

    etiqueta = "health"

    def __init__(self, nombre_app: str) -> None:
        self._nombre_app = nombre_app
        super().__init__()

    def _registrar_rutas(self) -> None:
        self.router.get("/health")(self.health)

    def health(self):
        return {"status": "ok", "app": self._nombre_app}
