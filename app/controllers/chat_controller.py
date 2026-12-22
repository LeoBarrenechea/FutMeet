from typing import Optional

from fastapi import Depends, Query, WebSocket, WebSocketDisconnect, status
from starlette.concurrency import run_in_threadpool

from app.controllers.controlador_base import ControladorBase
from app.core.conexiones_chat import GestorConexiones
from app.core.deps import Autenticador, usuario_actual
from app.models.almacen import Almacen
from app.models.base_datos import ErrorBaseDatos
from app.models.comentario_model import Comentario
from app.models.sala_model import Sala
from app.models.usuario_model import Usuario
from app.views.sala_view import ComentarioOut


class ChatController(ControladorBase):
    """Chat de un partido: historial por HTTP y mensajes en vivo por WebSocket."""

    etiqueta = "chat"
    MAX_CARACTERES = 300

    def __init__(self, almacen: Almacen, autenticador: Autenticador, conexiones: GestorConexiones) -> None:
        self._almacen = almacen
        self._autenticador = autenticador
        self._conexiones = conexiones
        super().__init__()

    def _registrar_rutas(self) -> None:
        self.router.get("/partidos/{id_partido}/mensajes", response_model=list[ComentarioOut])(self.historial_mensajes)
        self.router.websocket("/ws/partidos/{id_partido}/chat")(self.chat_ws)

    def historial_mensajes(
        self,
        id_partido: int,
        limit: int = Query(50, ge=1, le=100),
        before: Optional[int] = Query(None, description="id_comentario para paginar hacia atrás"),
        _: Usuario = Depends(usuario_actual),
    ):
        with self._almacen.transaccion() as datos:
            sala = datos.salas.buscar_por_partido(id_partido)
            return datos.comentarios.listar_por_sala(sala.id_sala, limit, before) if sala else []

    async def chat_ws(self, websocket: WebSocket, id_partido: int):
        # La BD es síncrona: se consulta en otro hilo para no bloquear el resto de chats
        try:
            usuario = await run_in_threadpool(self._identificar, websocket)
            sala = await run_in_threadpool(self._entrar, id_partido, usuario) if usuario else None
        except ErrorBaseDatos:
            await websocket.close(code=status.WS_1011_INTERNAL_ERROR)
            return
        if usuario is None or sala is None:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION)
            return

        # Aceptamos confirmando el subprotocolo "bearer"
        await websocket.accept(subprotocol="bearer")
        self._conexiones.agregar(sala.id_sala, websocket)
        try:
            while True:
                await self._atender_mensaje(websocket, sala, usuario)
        except WebSocketDisconnect:
            self._conexiones.quitar(sala.id_sala, websocket)
        except Exception:
            self._conexiones.quitar(sala.id_sala, websocket)
            await websocket.close(code=status.WS_1011_INTERNAL_ERROR)

    async def _atender_mensaje(self, websocket: WebSocket, sala: Sala, usuario: Usuario) -> None:
        """Espera un mensaje, lo guarda y lo reparte a toda la sala."""
        data = await websocket.receive_json()
        texto = str(data.get("de_comentario", "")).strip()[:self.MAX_CARACTERES]
        if not texto:
            return
        # Se reparte cuando ya está guardado
        comentario = await run_in_threadpool(self._publicar, sala.id_sala, usuario.id_usuario, texto)
        mensaje = ComentarioOut.model_validate(comentario).model_dump(mode="json")
        await self._conexiones.difundir(sala.id_sala, mensaje)

    def _publicar(self, id_sala: int, id_usuario: int, texto: str) -> Comentario:
        with self._almacen.transaccion() as datos:
            return datos.comentarios.crear(id_sala, id_usuario, texto)

    def _identificar(self, websocket: WebSocket) -> Usuario | None:
        """
        El token viaja como subprotocolo WebSocket: el cliente abre con
        protocolos ["bearer", "<access_token>"]. Así evitamos ponerlo en la URL.
        """
        protocolos = websocket.scope.get("subprotocols", [])
        if len(protocolos) < 2 or protocolos[0] != "bearer":
            return None
        return self._autenticador.identificar(protocolos[1])

    def _entrar(self, id_partido: int, usuario: Usuario) -> Sala | None:
        """Une al usuario a la sala (la crea si hace falta). None si no hay partido."""
        with self._almacen.transaccion() as datos:
            if datos.partidos.buscar_por_id(id_partido) is None:
                return None
            sala = datos.salas.abrir(id_partido)
            datos.salas.unir(sala, usuario.id_usuario)
            return sala
