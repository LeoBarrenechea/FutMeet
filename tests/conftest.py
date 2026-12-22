"""
Preparación de las pruebas.

Usan la base de datos `futmeet_test`, que se VACÍA en cada ejecución. Las
credenciales salen del .env, pero el nombre de la base se fija aquí para que
nunca se toque la real.
"""
import os

BD_PRUEBAS = "futmeet_test"

# Antes de importar la app: la configuración se lee al importarla y el entorno manda sobre .env
os.environ["DB_NAME"] = BD_PRUEBAS
os.environ["JWT_SECRET"] = "secreto-solo-para-pruebas-de-mas-de-32-caracteres"

import pytest  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

from app.core.config import settings  # noqa: E402
from app.core.contrasenas import GestorContrasenas  # noqa: E402
from app.main import app  # noqa: E402
from tests.apoyo import BaseDePruebas, Jugador  # noqa: E402

# bcrypt es lento a propósito; con pocas rondas las pruebas van mucho más rápido
GestorContrasenas.RONDAS = 4


@pytest.fixture(scope="session")
def base():
    base = BaseDePruebas(settings)
    base.recrear()
    yield base
    base.cerrar()


@pytest.fixture(autouse=True)
def base_vacia(base):
    """Cada prueba empieza sin datos."""
    base.vaciar()


@pytest.fixture
def api():
    # Con "with", todas las conexiones del chat comparten bucle, como en el servidor real
    with TestClient(app) as cliente:
        yield cliente


@pytest.fixture
def ana(api):
    return Jugador(api, "ana")


@pytest.fixture
def leo(api):
    return Jugador(api, "leo")


@pytest.fixture
def partido(ana):
    """Partido creado por Ana."""
    return ana.crear_partido()
