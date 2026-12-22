from abc import ABC, abstractmethod
from collections.abc import Iterator
from contextlib import AbstractContextManager, contextmanager
from dataclasses import dataclass

from app.models.base_datos import BaseDatos
from app.models.comentario_repositorio import ComentarioRepositorio
from app.models.partido_repositorio import PartidoRepositorio
from app.models.sala_repositorio import SalaRepositorio
from app.models.usuario_repositorio import UsuarioRepositorio


@dataclass(frozen=True)
class Repositorios:
    """Repositorios que comparten una misma transacción."""

    usuarios: UsuarioRepositorio
    partidos: PartidoRepositorio
    salas: SalaRepositorio
    comentarios: ComentarioRepositorio


class Almacen(ABC):
    """
    Puerta de entrada a los datos. Es lo que se inyecta en los controladores:

        with almacen.transaccion() as datos:
            partido = datos.partidos.buscar_por_id(3)

    Lo de dentro se guarda todo junto al salir o, si hay un error, no se guarda nada.
    """

    @abstractmethod
    def transaccion(self) -> AbstractContextManager[Repositorios]:
        """Abre una transacción y entrega los repositorios que la comparten."""


class AlmacenMySQL(Almacen):
    def __init__(self, bd: BaseDatos) -> None:
        self._bd = bd

    @contextmanager
    def transaccion(self) -> Iterator[Repositorios]:
        with self._bd.transaccion() as conexion:
            yield Repositorios(
                usuarios=UsuarioRepositorio(conexion),
                partidos=PartidoRepositorio(conexion),
                salas=SalaRepositorio(conexion),
                comentarios=ComentarioRepositorio(conexion),
            )
