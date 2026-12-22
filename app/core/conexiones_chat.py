from typing import Any

from fastapi import WebSocket


class GestorConexiones:
    """
    Gestor en memoria de conexiones WebSocket agrupadas por sala.

    Nota: es por proceso. Con varios workers de uvicorn habría que usar un
    backend de pub/sub (p.ej. Redis) para propagar entre procesos.
    """

    def __init__(self) -> None:
        self._salas: dict[int, set[WebSocket]] = {}

    def agregar(self, id_sala: int, ws: WebSocket) -> None:
        self._salas.setdefault(id_sala, set()).add(ws)

    def quitar(self, id_sala: int, ws: WebSocket) -> None:
        conexiones = self._salas.get(id_sala)
        if conexiones:
            conexiones.discard(ws)
            if not conexiones:
                self._salas.pop(id_sala, None)

    async def difundir(self, id_sala: int, mensaje: dict[str, Any]) -> None:
        muertos: list[WebSocket] = []
        for ws in list(self._salas.get(id_sala, set())):
            try:
                await ws.send_json(mensaje)
            except Exception:
                muertos.append(ws)
        for ws in muertos:
            self.quitar(id_sala, ws)
