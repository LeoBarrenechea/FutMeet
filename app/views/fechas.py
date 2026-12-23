"""Fechas de la API: siempre en UTC. El móvil las muestra en su hora local."""
from datetime import datetime, timezone
from typing import Annotated

from pydantic import AfterValidator, AwareDatetime


def _a_utc_sin_zona(fecha: datetime) -> datetime:
    """MySQL guarda la fecha sin zona, así que antes hay que pasarla a UTC."""
    try:
        return fecha.astimezone(timezone.utc).replace(tzinfo=None)
    except OverflowError as error:
        raise ValueError("Fecha fuera de rango") from error


def _exigir_futura(fecha: datetime) -> datetime:
    """Compara con el reloj del servidor, no con el del móvil."""
    if fecha <= datetime.now(timezone.utc).replace(tzinfo=None):
        raise ValueError("La fecha y la hora del partido ya han pasado")
    return fecha


def _marcar_utc(fecha: datetime) -> datetime:
    return fecha.replace(tzinfo=timezone.utc) if fecha.tzinfo is None else fecha


# Entrada: exige zona horaria ("...Z" o "...+02:00")
FechaEntrada = Annotated[AwareDatetime, AfterValidator(_a_utc_sin_zona)]
FechaFutura = Annotated[FechaEntrada, AfterValidator(_exigir_futura)]
# Salida: termina en "Z"
FechaSalida = Annotated[datetime, AfterValidator(_marcar_utc)]
