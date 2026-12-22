"""Punto de arranque: crea las piezas reales. `uvicorn app.main:app`"""
from app.aplicacion import Aplicacion
from app.core.config import Settings
from app.core.contrasenas import GestorContrasenas
from app.models.almacen import AlmacenMySQL
from app.models.base_datos import BaseDatos

config = Settings()
app = Aplicacion(config, AlmacenMySQL(BaseDatos(config)), GestorContrasenas()).api
