from concurrent.futures import ThreadPoolExecutor
from datetime import datetime
from threading import Barrier

import pytest
from fastapi.testclient import TestClient

from app.aplicacion import Aplicacion
from app.core.config import Settings
from app.models.almacen import AlmacenMySQL
from app.models.base_datos import BaseDatos, DatoDuplicado
from tests.apoyo import BaseDePruebas, Jugador

PARTIDO = {"de_lugar": "Campo", "fe_partido": datetime(2030, 5, 1, 18), "nm_plazas_libres": 5}


class TestSeguro:
    def test_las_pruebas_no_usan_la_base_real(self, config):
        assert config.DB_NAME == "futmeet_test"

    def test_se_niega_a_vaciar_la_base_real(self):
        with pytest.raises(RuntimeError):
            BaseDePruebas(Settings(DB_NAME="futmeet", JWT_SECRET="x" * 40))


class TestTransacciones:
    def test_un_error_a_mitad_no_deja_nada_guardado(self, almacen):
        with pytest.raises(ZeroDivisionError):
            with almacen.transaccion() as datos:
                usuario = datos.usuarios.crear(Jugador.datos_registro("ana"), "hash")
                id_partido = datos.partidos.crear(usuario.id_usuario, PARTIDO)
                assert datos.partidos.buscar_por_id(id_partido) is not None
                raise ZeroDivisionError

        with almacen.transaccion() as datos:
            assert datos.usuarios.buscar_por_usuario("ana") is None
            assert datos.partidos.listar(yo=1) == []

    def test_si_todo_va_bien_se_guarda_junto(self, almacen):
        with almacen.transaccion() as datos:
            usuario = datos.usuarios.crear(Jugador.datos_registro("ana"), "hash")
            datos.partidos.crear(usuario.id_usuario, PARTIDO)
        with almacen.transaccion() as datos:
            assert [p.de_lugar for p in datos.partidos.listar_por_creador(usuario.id_usuario)] == ["Campo"]

    def test_un_duplicado_deshace_lo_anterior(self, almacen):
        with pytest.raises(DatoDuplicado):
            with almacen.transaccion() as datos:
                datos.usuarios.crear(Jugador.datos_registro("ana"), "hash")
                datos.usuarios.crear(Jugador.datos_registro("ana"), "hash")
        with almacen.transaccion() as datos:
            assert datos.usuarios.buscar_por_usuario("ana") is None

    def test_no_se_agotan_las_conexiones_tras_muchos_errores(self, almacen):
        for _ in range(20):
            with pytest.raises(ZeroDivisionError):
                with almacen.transaccion():
                    raise ZeroDivisionError
        with almacen.transaccion() as datos:
            assert datos.partidos.listar(yo=1) == []


class TestPeticionesALaVez:
    """Solo MySQL puede demostrarlo: la versión en memoria atiende de una en una."""

    @staticmethod
    def _a_la_vez(accion, veces=4):
        salida = Barrier(veces)

        def ejecutar(numero):
            salida.wait(timeout=10)
            return accion(numero)

        with ThreadPoolExecutor(veces) as hilos:
            return list(hilos.map(ejecutar, range(veces)))

    def test_el_mismo_registro_solo_entra_una_vez(self, base, api):
        datos = Jugador.datos_registro("ana")
        estados = self._a_la_vez(lambda _: api.post("/auth/register", json=datos).status_code)
        assert sorted(estados) == [201, 409, 409, 409]
        assert len(base.consultar("SELECT * FROM fut_usuario")) == 1

    def test_un_partido_tiene_una_sola_sala(self, base, ana, partido):
        respuestas = self._a_la_vez(lambda _: ana.get(f"/partidos/{partido}/sala"))
        assert [r.status_code for r in respuestas] == [200] * 4
        assert len({r.json()["id_sala"] for r in respuestas}) == 1
        assert len(base.consultar("SELECT * FROM fut_sala_partido")) == 1


class TestSinBaseDeDatos:
    def test_responde_un_error_claro_sin_detalles_internos(self, contrasenas):
        config = Settings(DB_HOST="127.0.0.1", DB_NAME="futmeet_test", DB_USER="nadie", DB_PASS="mala", JWT_SECRET="x" * 40)
        aplicacion = Aplicacion(config, AlmacenMySQL(BaseDatos(config)), contrasenas)
        with TestClient(aplicacion.api) as api:
            respuesta = api.post("/auth/login", json={"email": "a@ejemplo.com", "contrasena": "x"})
        assert respuesta.status_code == 500
        assert respuesta.json() == {"detail": "No se pudo completar la operación. Inténtalo de nuevo."}


class TestBaseReal:
    """Lo que solo se puede comprobar con MySQL."""

    def test_todas_las_conexiones_usan_utc(self, config, base):
        bd = BaseDatos(config)
        for _ in range(12):  # más que conexiones hay: se comprueba también al reutilizarlas
            with bd.transaccion() as conexion:
                fila = conexion.consultar(
                    "SELECT @@session.time_zone AS zona, TIMESTAMPDIFF(SECOND, UTC_TIMESTAMP(), NOW()) AS desfase"
                )[0]
            assert fila == {"zona": "+00:00", "desfase": 0}

    def test_eliminar_una_cuenta_elimina_sus_estadisticas(self, base, ana):
        base.ejecutar("INSERT INTO fut_estadisticas_usuario (id_usuario) VALUES (%s)", (ana.id,))
        for eliminado in (1, 0):
            base.ejecutar("UPDATE fut_usuario SET fl_eliminado = %s WHERE id_usuario = %s", (eliminado, ana.id))
            assert base.consultar("SELECT fl_eliminado FROM fut_estadisticas_usuario") == [{"fl_eliminado": eliminado}]
