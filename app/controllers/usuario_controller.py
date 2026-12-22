from fastapi import Depends, HTTPException, status

from app.controllers.controlador_base import ControladorBase
from app.core.deps import usuario_actual
from app.models.almacen import Almacen
from app.models.usuario_model import Usuario
from app.views.usuario_view import UsuarioOut, UsuarioPublicoOut, UsuarioUpdate


class UsuarioController(ControladorBase):
    prefijo = "/usuarios"
    etiqueta = "usuarios"

    def __init__(self, almacen: Almacen) -> None:
        self._almacen = almacen
        super().__init__()

    def _registrar_rutas(self) -> None:
        # "/me" va antes que "/{id_usuario}" para que no lo capture
        self.router.get("/me", response_model=UsuarioOut)(self.get_me)
        self.router.put("/me", response_model=UsuarioOut)(self.update_me)
        self.router.get("/{id_usuario}", response_model=UsuarioPublicoOut)(self.get_usuario)

    def get_me(self, usuario: Usuario = Depends(usuario_actual)):
        return usuario

    def update_me(self, cambios: UsuarioUpdate, usuario: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as datos:
            datos.usuarios.actualizar(usuario, cambios.model_dump(exclude_unset=True, mode="json"))
        return usuario

    def get_usuario(self, id_usuario: int, _: Usuario = Depends(usuario_actual)):
        with self._almacen.transaccion() as datos:
            usuario = datos.usuarios.buscar_por_id(id_usuario)
        if usuario is None:
            raise HTTPException(status.HTTP_404_NOT_FOUND, "Usuario no encontrado")
        return usuario
