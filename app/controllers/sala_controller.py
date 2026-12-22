from fastapi import Depends, HTTPException, status

from app.controllers.controlador_base import ControladorBase
from app.core.deps import usuario_actual
from app.models.partido_model import Partido
from app.models.sala_model import Sala
from app.models.usuario_model import Usuario
from app.views.sala_view import SalaOut


class SalaController(ControladorBase):
    prefijo = "/partidos"
    etiqueta = "sala"

    def _registrar_rutas(self) -> None:
        self.router.post("/{id_partido}/sala/unirse", response_model=SalaOut)(self.unirse_sala)
        self.router.get("/{id_partido}/sala", response_model=SalaOut)(self.ver_sala)

    def unirse_sala(self, id_partido: int, usuario: Usuario = Depends(usuario_actual)):
        sala = self._abrir_sala(id_partido)
        sala.unir(usuario.id_usuario)
        return SalaOut.model_validate(sala)

    def ver_sala(self, id_partido: int, _: Usuario = Depends(usuario_actual)):
        return SalaOut.model_validate(self._abrir_sala(id_partido))

    @staticmethod
    def _abrir_sala(id_partido: int) -> Sala:
        partido = Partido.buscar_por_id(id_partido)
        sala = partido.abrir_sala() if partido else None
        if sala is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Partido no encontrado")
        return sala
