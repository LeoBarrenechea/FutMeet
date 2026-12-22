from fastapi import Depends, HTTPException, status

from app.controllers.controlador_base import ControladorBase
from app.core.deps import usuario_actual
from app.models.almacen import Almacen
from app.models.usuario_model import Usuario
from app.views.partido_view import PartidoCreate, PartidoOut


class PartidoController(ControladorBase):
    prefijo = "/partidos"
    etiqueta = "partidos"

    def __init__(self, almacen: Almacen) -> None:
        self._almacen = almacen
        super().__init__()

    def _registrar_rutas(self) -> None:
        self.router.get("", response_model=list[PartidoOut])(self.listar_partidos)
        self.router.post("", response_model=PartidoOut, status_code=status.HTTP_201_CREATED)(self.crear_partido)
        # "/mios" va antes que "/{id_partido}" para que no lo capture
        self.router.get("/mios", response_model=list[PartidoOut])(self.mis_partidos)
        self.router.get("/{id_partido}", response_model=PartidoOut)(self.detalle_partido)

    def listar_partidos(self, _: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as bd:
            return bd.partidos.listar()

    def crear_partido(self, datos: PartidoCreate, usuario: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as bd:
            return bd.partidos.crear(usuario.id_usuario, datos.model_dump())

    def mis_partidos(self, usuario: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as bd:
            return bd.partidos.listar_por_creador(usuario.id_usuario)

    def detalle_partido(self, id_partido: int, _: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as bd:
            partido = bd.partidos.buscar_por_id(id_partido)
        if partido is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Partido no encontrado")
        return partido
