"""
Piezas que se inyectan en las pruebas. Cada prueba pide las que necesita por su nombre.

- `python -m pytest`            usa MySQL, en la base `futmeet_test`, que se VACÍA.
- `python -m pytest --memoria`  no necesita MySQL; omite lo que solo tiene sentido allí.
"""
import pytest
from fastapi.testclient import TestClient

from app.aplicacion import Aplicacion
from app.core.config import Settings
from app.core.contrasenas import GestorContrasenas
from app.models.almacen import AlmacenMySQL
from app.models.base_datos import BaseDatos
from tests.apoyo import SECRETO, BaseDePruebas, Jugador
from tests.memoria import AlmacenEnMemoria


def pytest_addoption(parser):
    parser.addoption("--memoria", action="store_true", help="Prueba sin MySQL, con datos en memoria")


@pytest.fixture(scope="session")
def config():
    """Credenciales del .env, pero con la base y el secreto de pruebas."""
    return Settings(DB_NAME="futmeet_test", JWT_SECRET=SECRETO)


@pytest.fixture(scope="session")
def base_preparada(request, config):
    if request.config.getoption("--memoria"):
        pytest.skip("Necesita MySQL")
    base = BaseDePruebas(config)
    base.recrear()
    yield base
    base.cerrar()


@pytest.fixture(scope="session")
def almacen_mysql(config, base_preparada):
    return AlmacenMySQL(BaseDatos(config))


@pytest.fixture
def base(base_preparada):
    """Acceso directo a la base de pruebas, vacía. La prueba que la pide necesita MySQL."""
    base_preparada.vaciar()
    return base_preparada


@pytest.fixture
def almacen(request):
    if request.config.getoption("--memoria"):
        return AlmacenEnMemoria()
    request.getfixturevalue("base")  # empieza sin datos
    return request.getfixturevalue("almacen_mysql")


@pytest.fixture(scope="session")
def contrasenas():
    # bcrypt es lento a propósito; con pocas rondas las pruebas van mucho más rápido
    return GestorContrasenas(rondas=4)


@pytest.fixture
def api(config, almacen, contrasenas):
    # Con "with", todas las conexiones del chat comparten bucle, como en el servidor real
    with TestClient(Aplicacion(config, almacen, contrasenas).api) as cliente:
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
