import logging
from collections.abc import Iterator
from contextlib import contextmanager
from threading import Lock
from typing import Any, Optional

from mysql.connector import Error, errorcode, pooling

from app.core.config import Settings

logger = logging.getLogger(__name__)


class ErrorBaseDatos(Exception):
    """La base de datos no pudo completar la operación."""


class DatoDuplicado(ErrorBaseDatos):
    """Ya existe una fila con un valor que debe ser único."""


class Conexion:
    """
    Consultas dentro de una transacción abierta. La entrega BaseDatos.transaccion().

    El SQL lleva siempre parámetros (`%(nombre)s`); nunca se concatenan valores.
    """

    def __init__(self, cursor: Any) -> None:
        self._cursor = cursor

    def consultar(self, sql: str, params: Optional[dict[str, Any]] = None) -> list[dict[str, Any]]:
        """Ejecuta un SELECT y devuelve las filas como diccionarios."""
        self._ejecutar(sql, params)
        return self._cursor.fetchall()

    def insertar(self, sql: str, valores: dict[str, Any]) -> int:
        """Ejecuta un INSERT y devuelve el id nuevo."""
        self._ejecutar(sql, valores)
        return self._cursor.lastrowid or 0

    def modificar(self, sql: str, valores: dict[str, Any]) -> None:
        """Ejecuta un INSERT, UPDATE o DELETE del que no se necesita el id."""
        self._ejecutar(sql, valores)

    def _ejecutar(self, sql: str, params: Optional[dict[str, Any]]) -> None:
        try:
            self._cursor.execute(sql, params or {})
        except Error as error:
            # Solo el código: el mensaje de MySQL puede incluir datos personales
            logger.error("Error %s al ejecutar una consulta", error.errno)
            tipo = DatoDuplicado if error.errno == errorcode.ER_DUP_ENTRY else ErrorBaseDatos
            raise tipo(f"Error {error.errno} de MySQL") from error


class BaseDatos:
    """Conexiones a MySQL. Recibe la configuración y las abre cuando hacen falta."""

    def __init__(self, config: Settings) -> None:
        self._config = config
        self._pool: Optional[pooling.MySQLConnectionPool] = None
        self._cerrojo = Lock()

    @contextmanager
    def transaccion(self) -> Iterator[Conexion]:
        """
        Todo lo que se haga dentro se guarda junto al terminar. Si algo falla,
        no se guarda nada y el error sigue su curso.
        """
        conexion = self._obtener_conexion()
        try:
            cursor = conexion.cursor(dictionary=True)
            try:
                yield Conexion(cursor)
                self._confirmar(conexion)
            except BaseException:
                self._deshacer(conexion)
                raise
            finally:
                cursor.close()
        finally:
            conexion.close()  # la devuelve al pool

    def _obtener_conexion(self) -> Any:
        try:
            with self._cerrojo:
                if self._pool is None:
                    self._pool = pooling.MySQLConnectionPool(
                        pool_name="futmeet_pool",
                        pool_size=5,
                        pool_reset_session=True,
                        host=self._config.DB_HOST,
                        user=self._config.DB_USER,
                        password=self._config.DB_PASS,
                        database=self._config.DB_NAME,
                        autocommit=False,
                        time_zone="+00:00",  # todas las fechas, en UTC
                        connection_timeout=10,
                    )
            return self._pool.get_connection()
        except Error as error:
            logger.error("Error %s al conectar con la base de datos", error.errno)
            raise ErrorBaseDatos("No hay conexión con la base de datos") from error

    @staticmethod
    def _confirmar(conexion: Any) -> None:
        try:
            conexion.commit()
        except Error as error:
            logger.error("Error %s al guardar la transacción", error.errno)
            raise ErrorBaseDatos("No se pudo guardar la transacción") from error

    @staticmethod
    def _deshacer(conexion: Any) -> None:
        try:
            conexion.rollback()
        except Error as error:
            # Si se perdió la conexión, MySQL ya deshace la transacción por su cuenta
            logger.error("Error %s al deshacer la transacción", error.errno)
