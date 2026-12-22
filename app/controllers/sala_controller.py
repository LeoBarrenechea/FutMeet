from fastapi import Depends, HTTPException, status

from app.controllers.controlador_base import ControladorBase
from app.core.deps import usuario_actual
from app.models.almacen import Almacen, Repositorios
from app.models.sala_model import Sala
from app.models.usuario_model import Usuario
from app.views.sala_view import SalaOut


class SalaController(ControladorBase):
    prefijo = "/partidos"
    etiqueta = "sala"

    def __init__(self, almacen: Almacen) -> None:
        self._almacen = almacen
        super().__init__()

    def _registrar_rutas(self) -> None:
        self.router.post("/{id_partido}/sala/unirse", response_model=SalaOut)(self.unirse_sala)
        self.router.get("/{id_partido}/sala", response_model=SalaOut)(self.ver_sala)

    def unirse_sala(self, id_partido: int, usuario: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as datos:
            sala = self._abrir_sala(datos, id_partido)
            datos.salas.unir(sala, usuario.id_usuario)
            return sala

    def ver_sala(self, id_partido: int, _: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as datos:
            return self._abrir_sala(datos, id_partido)

    @staticmethod
    def _abrir_sala(datos: Repositorios, id_partido: int) -> Sala:
        if datos.partidos.buscar_por_id(id_partido) is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Partido no encontrado")
        return datos.salas.abrir(id_partido)
