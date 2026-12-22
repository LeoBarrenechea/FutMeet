"""
Almacén en memoria: sustituye a MySQL en las pruebas (`pytest --memoria`).

Imita lo que la app espera de la base de datos: valores únicos, orden de las
listas y transacciones que se deshacen si hay un error.
"""
from collections.abc import Iterator
from contextlib import contextmanager
from copy import deepcopy
from dataclasses import dataclass, field
from datetime import datetime, timezone
from threading import RLock

from app.models.almacen import Almacen, Repositorios
from app.models.base_datos import DatoDuplicado
from app.models.comentario_model import Comentario
from app.models.comentario_repositorio import ComentarioRepositorio
from app.models.partido_model import Partido
from app.models.partido_repositorio import PartidoRepositorio
from app.models.sala_model import Miembro, Sala
from app.models.sala_repositorio import SalaRepositorio
from app.models.usuario_model import Usuario
from app.models.usuario_repositorio import UsuarioRepositorio


def ahora_utc() -> datetime:
    return datetime.now(timezone.utc).replace(tzinfo=None)


@dataclass
class Datos:
    usuarios: dict[int, Usuario] = field(default_factory=dict)
    partidos: dict[int, Partido] = field(default_factory=dict)
    salas: dict[int, Sala] = field(default_factory=dict)  # por id de partido
    comentarios: list[Comentario] = field(default_factory=list)


# Heredan de los reales para tener los mismos métodos. Si falta uno por imitar,
# fallará con claridad, porque aquí la "conexión" es Datos y no entiende SQL.

class UsuariosEnMemoria(UsuarioRepositorio):
    def buscar_por_id(self, id_usuario):
        return deepcopy(self._conexion.usuarios.get(id_usuario))

    def buscar_por_email(self, email):
        return self._primero(lambda u: u.de_email.lower() == email.lower())

    def buscar_por_usuario(self, usuario):
        return self._primero(lambda u: u.de_usuario.lower() == usuario.lower())

    def crear(self, datos, hash_contrasena):
        if self.buscar_por_email(datos['de_email']) or self.buscar_por_usuario(datos['de_usuario']):
            raise DatoDuplicado("Usuario repetido")
        id_nuevo = len(self._conexion.usuarios) + 1
        fila = {**datos, 'id_usuario': id_nuevo, 'de_contrasena': hash_contrasena}
        self._conexion.usuarios[id_nuevo] = Usuario.desde_fila(fila)
        return self.buscar_por_id(id_nuevo)

    def actualizar(self, usuario, cambios):
        usuario.cambiar(cambios)
        self._conexion.usuarios[usuario.id_usuario].cambiar(cambios)

    def _primero(self, condicion):
        return deepcopy(next(filter(condicion, self._conexion.usuarios.values()), None))


class PartidosEnMemoria(PartidoRepositorio):
    def listar(self, yo):
        return [self.buscar_por_id(id_partido, yo) for id_partido in reversed(self._conexion.partidos)]

    def listar_por_creador(self, yo):
        return [p for p in self.listar(yo) if p.id_usuario_creador == yo]

    def listar_proximos(self, yo):
        return sorted((
            p for p in self.listar(yo)
            if p.fe_partido > ahora_utc()
            and ((not p.fe_cancelado and p.nm_plazas_libres) or p.fl_apuntado or p.id_usuario_creador == yo)
        ), key=lambda p: (p.fe_partido, p.id_partido))

    def listar_jugados(self, yo):
        return sorted((
            p for p in self.listar(yo) if p.fe_partido <= ahora_utc() and not p.fe_cancelado and p.fl_apuntado
        ), key=lambda p: (p.fe_partido, p.id_partido), reverse=True)

    def buscar_por_id(self, id_partido, yo=None):
        partido = deepcopy(self._conexion.partidos.get(id_partido))
        if partido:
            sala = self._conexion.salas.get(id_partido)
            partido.fl_apuntado = sala is not None and sala.tiene_miembro(yo)
        return partido

    def crear(self, id_usuario_creador, datos):
        id_nuevo = len(self._conexion.partidos) + 1
        fila = {**datos, 'id_partido': id_nuevo, 'id_usuario_creador': id_usuario_creador, 'fe_creado': ahora_utc()}
        self._conexion.partidos[id_nuevo] = Partido.desde_fila(fila)
        return id_nuevo


class SalasEnMemoria(SalaRepositorio):
    def buscar_por_partido(self, id_partido):
        return deepcopy(self._conexion.salas.get(id_partido))

    def abrir(self, id_partido):
        nueva = Sala(id_sala=len(self._conexion.salas) + 1, id_partido=id_partido)
        return deepcopy(self._conexion.salas.setdefault(id_partido, nueva))

    def unir(self, sala, id_usuario):
        guardada = self._conexion.salas[sala.id_partido]
        if not guardada.tiene_miembro(id_usuario):
            usuario = self._conexion.usuarios[id_usuario]
            guardada.miembros.append(Miembro(id_usuario, usuario.de_usuario, usuario.de_nombre, ahora_utc()))
        sala.miembros = deepcopy(guardada.miembros)


class ComentariosEnMemoria(ComentarioRepositorio):
    def listar_por_sala(self, id_sala, limit=50, before_id=None):
        previos = [
            c for c in self._conexion.comentarios
            if c.id_sala == id_sala and (before_id is None or c.id_comentario < before_id)
        ]
        return deepcopy(previos[-limit:])

    def crear(self, id_sala, id_usuario, texto):
        autor = self._conexion.usuarios[id_usuario]
        comentario = Comentario(
            id_comentario=len(self._conexion.comentarios) + 1,
            id_sala=id_sala,
            id_usuario=id_usuario,
            de_usuario=autor.de_usuario,
            de_nombre=autor.de_nombre,
            de_comentario=texto,
            fe_creado=ahora_utc().replace(microsecond=0),
        )
        self._conexion.comentarios.append(comentario)
        return deepcopy(comentario)


class AlmacenEnMemoria(Almacen):
    def __init__(self) -> None:
        self._datos = Datos()
        self._cerrojo = RLock()

    @contextmanager
    def transaccion(self) -> Iterator[Repositorios]:
        with self._cerrojo:
            borrador = deepcopy(self._datos)
            yield Repositorios(
                usuarios=UsuariosEnMemoria(borrador),
                partidos=PartidosEnMemoria(borrador),
                salas=SalasEnMemoria(borrador),
                comentarios=ComentariosEnMemoria(borrador),
            )
            self._datos = borrador  # solo se llega aquí si no hubo errores
