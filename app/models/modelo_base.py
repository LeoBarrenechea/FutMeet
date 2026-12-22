from dataclasses import dataclass, fields
from typing import Any, Optional, Self

from app.models.base_datos import BaseDatos


@dataclass
class ModeloBase:
    """
    Clase padre de las entidades. Convierte filas de MySQL en objetos y
    concentra el acceso a la BD; cada hija aporta su SQL y sus reglas.
    """

    @classmethod
    def _desde_fila(cls, fila: dict[str, Any]) -> Self:
        """Crea el objeto con las columnas que conoce e ignora las demás."""
        propias = {campo.name for campo in fields(cls)}
        return cls(**{col: valor for col, valor in fila.items() if col in propias})

    @classmethod
    def _consultar(cls, sql: str, params: Optional[dict[str, Any]] = None) -> list[Self]:
        with BaseDatos() as db:
            db.query(sql)
            return [cls._desde_fila(fila) for fila in db.get(params)]

    @classmethod
    def _consultar_uno(cls, sql: str, params: dict[str, Any]) -> Optional[Self]:
        objetos = cls._consultar(sql, params)
        return objetos[0] if objetos else None

    @staticmethod
    def _insertar(sql: str, valores: dict[str, Any]) -> int:
        """Ejecuta un INSERT y devuelve el id nuevo (0 si falla)."""
        with BaseDatos() as db:
            db.query(sql)
            return db.lastId() if db.insert(valores) else 0

    @staticmethod
    def _ejecutar(sql: str, valores: dict[str, Any]) -> bool:
        with BaseDatos() as db:
            db.query(sql)
            return db.insert(valores)
