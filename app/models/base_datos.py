import logging
from typing import Any, Dict, List, Optional

from mysql.connector import Error, pooling

from app.core.config import settings

logger = logging.getLogger(__name__)

class BaseDatos:
    """
    Gestor de conexión a BD MySQL con pool de conexiones seguro.
    Las credenciales salen de la configuración (.env):
    - DB_HOST, DB_USER, DB_PASS, DB_NAME
    """
    
    _pool: Optional[pooling.MySQLConnectionPool] = None
    
    def __init__(
            self, 
            host: Optional[str] = None, 
            userDB: Optional[str] = None, 
            contrasenya: Optional[str] = None, 
            database: Optional[str] = None
        ) -> None:
        
        self.__HOST = host or settings.DB_HOST
        self.__USER = userDB or settings.DB_USER
        self.__PASSWORD = contrasenya or settings.DB_PASS
        self.__DATABASE = database or settings.DB_NAME
        
        self.__sql: str = ""
        self.__conexion: Optional[Any] = None
        self.__cursor: Optional[Any] = None

    def __enter__(self) -> "BaseDatos":
        try:
            # Crear pool una sola vez (singleton pattern)
            if BaseDatos._pool is None:
                BaseDatos._pool = pooling.MySQLConnectionPool(
                    pool_name="futmeet_pool",
                    pool_size=5,
                    pool_reset_session=True,
                    host=self.__HOST,
                    user=self.__USER,
                    password=self.__PASSWORD,
                    database=self.__DATABASE,
                    autocommit=False,
                    connection_timeout=10,
                )
            
            self.__conexion = BaseDatos._pool.get_connection()
            self.__cursor = self.__conexion.cursor(dictionary=True)
            logger.debug(f"Conexión establecida a {self.__DATABASE}")
            return self
            
        except Error as e:
            logger.error(f"Error al conectar a la base de datos: {e}")
            raise

    def __exit__(self, exc_type, exc_value, traceback) -> None:
        try:
            if self.__cursor:
                self.__cursor.close()
            if self.__conexion and self.__conexion.is_connected():
                self.__conexion.close()
                logger.debug("Conexión cerrada")
        except Error as e:
            logger.error(f"Error al cerrar conexión: {e}")

    def query(self, sql: str) -> None:
        """
        Almacenar consulta SQL con protección contra SQL Injection.
        Debe usarse con parámetros en el diccionario de valores.
        
        Ejemplo correcto:
            db.query("SELECT * FROM usuarios WHERE ciudad = %(ciudad)s")
        
        Nunca hacer concatenación directa con variables.
        """
        if not sql or not isinstance(sql, str):
            raise ValueError("SQL debe ser una cadena no vacía")
        self.__sql = sql

    def get(self, params: Optional[Dict[str, Any]] = None) -> List[Dict[str, Any]]:
        """
        Ejecutar SELECT almacenada en query() con parámetros seguros.
        
        Args:
            params: Diccionario con valores para los placeholders
            
        Returns:
            Lista de registros como diccionarios
        """
        if self.__cursor is None:
            raise RuntimeError("La conexión no está abierta. Usa: with BaseDatos() as db:")
        
        try:
            if params:
                self.__cursor.execute(self.__sql, params)
            else:
                self.__cursor.execute(self.__sql)
            
            resultado = self.__cursor.fetchall()
            logger.debug(f"Query ejecutada: {len(resultado)} registros obtenidos")
            return resultado
            
        except Error as e:
            logger.error(f"Error al ejecutar consulta: {e}")
            raise

    def lastId(self) -> int:
        """Devuelve el id autogenerado del último INSERT (0 si no hay)."""
        if self.__cursor is None:
            return 0
        return self.__cursor.lastrowid or 0

    def insert(self, valores: Dict[str, Any]) -> bool:
        """
        Ejecutar INSERT/UPDATE/DELETE con parámetros seguros.
        La consulta SQL debe estar almacenada previamente en query().
        
        Args:
            valores: Diccionario con los valores a insertar/actualizar
            
        Returns:
            True si la operación fue exitosa, False en caso contrario
        """
        if self.__cursor is None or self.__conexion is None:
            raise RuntimeError("La conexión no está abierta. Usa: with BaseDatos() as db:")
        
        if not isinstance(valores, dict):
            raise ValueError("Los valores deben ser un diccionario")
        
        try:
            self.__cursor.execute(self.__sql, valores)
            self.__conexion.commit()
            logger.info(f"INSERT/UPDATE/DELETE: {self.__cursor.rowcount} filas afectadas")
            return True
            
        except Error as error:
            self.__conexion.rollback()
            logger.error(f"Error al ejecutar consulta: {error}")
            return False
