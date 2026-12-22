from dataclasses import dataclass, fields
from typing import Any, Self


@dataclass
class ModeloBase:
    """Clase padre de las entidades: datos y reglas, sin acceso a la base de datos."""

    @classmethod
    def desde_fila(cls, fila: dict[str, Any]) -> Self:
        """Crea el objeto con las columnas que conoce e ignora las demás."""
        propias = {campo.name for campo in fields(cls)}
        return cls(**{col: valor for col, valor in fila.items() if col in propias})
