from abc import ABC, abstractmethod

from fastapi import APIRouter


class ControladorBase(ABC):
    """Clase padre de los controladores: cada hija define su prefijo y sus rutas."""

    prefijo: str = ""
    etiqueta: str = ""

    def __init__(self) -> None:
        self.router = APIRouter(prefix=self.prefijo, tags=[self.etiqueta])
        self._registrar_rutas()

    @abstractmethod
    def _registrar_rutas(self) -> None:
        """Asocia cada URL con un método del controlador."""
