from typing import Optional

from pydantic import BaseModel, Field

from app.views.fechas import FechaFutura, FechaSalida


class PartidoCreate(BaseModel):
    model_config = {"str_strip_whitespace": True}

    de_lugar: str = Field(min_length=1, max_length=250)
    de_pais: Optional[str] = Field(default=None, max_length=50)
    fe_partido: FechaFutura
    # Las que quedan por cubrir, sin contar al creador. El máximo solo frena errores al teclear
    nm_plazas_libres: int = Field(strict=True, ge=1, le=999)


class PartidoOut(BaseModel):
    id_partido: int
    id_usuario_creador: int
    de_lugar: str
    fe_partido: FechaSalida
    nm_plazas_libres: int
    de_pais: Optional[str] = None
    fe_cancelado: Optional[FechaSalida] = None
    fl_apuntado: bool
    fe_creado: Optional[FechaSalida] = None

    model_config = {"from_attributes": True}
