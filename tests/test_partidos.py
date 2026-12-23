from datetime import datetime, timedelta, timezone

import pytest

from app.models.base_datos import ErrorBaseDatos
from app.models.sala_repositorio import SalaRepositorio
from tests.memoria import SalasEnMemoria

DATOS = {"de_lugar": "Campo", "fe_partido": "2030-05-01T18:00:00Z", "nm_plazas_libres": 5}


class TestCrearPartido:
    def test_guarda_lugar_fecha_y_creador(self, ana):
        id_partido = ana.crear_partido(de_lugar="Campo Sur", de_pais="España")
        partido = ana.get(f"/partidos/{id_partido}").json()
        assert partido["de_lugar"] == "Campo Sur"
        assert partido["de_pais"] == "España"
        assert partido["fe_partido"] == "2030-05-01T18:00:00Z"
        assert partido["id_usuario_creador"] == ana.id

    def test_un_usuario_puede_crear_varios(self, ana):
        assert ana.crear_partido() != ana.crear_partido()

    def test_no_se_puede_crear_en_nombre_de_otro(self, ana, leo):
        id_partido = ana.crear_partido(id_usuario_creador=leo.id)
        assert ana.get(f"/partidos/{id_partido}").json()["id_usuario_creador"] == ana.id

    @pytest.mark.parametrize("datos", [
        {"de_lugar": ""}, {"de_lugar": "   "}, {"de_lugar": "x" * 251}, {"fe_partido": "ayer"},
        {"nm_plazas_libres": 0}, {"nm_plazas_libres": -1}, {"nm_plazas_libres": 1000},
        {"nm_plazas_libres": 2.5}, {"nm_plazas_libres": True}, {"nm_plazas_libres": None},
    ])
    def test_rechaza_datos_no_validos(self, ana, datos):
        assert ana.pedir("POST", "/partidos", json={**DATOS, **datos}).status_code == 422
        assert ana.get("/partidos").json() == []

    @pytest.mark.parametrize("campo", list(DATOS))
    def test_lugar_fecha_y_plazas_son_obligatorios(self, ana, campo):
        datos = {clave: valor for clave, valor in DATOS.items() if clave != campo}
        assert ana.pedir("POST", "/partidos", json=datos).status_code == 422

    @pytest.mark.parametrize("plazas", [1, 13, 999])
    def test_el_creador_queda_apuntado_sin_gastar_plaza(self, ana, plazas):
        id_partido = ana.crear_partido(nm_plazas_libres=plazas)
        assert ana.get(f"/partidos/{id_partido}").json()["nm_plazas_libres"] == plazas
        miembros = ana.get(f"/partidos/{id_partido}/sala").json()["miembros"]
        assert [m["id_usuario"] for m in miembros] == [ana.id]

    def test_la_fecha_debe_ser_futura(self, ana):
        ahora = datetime.now(timezone.utc)
        for minutos, esperado in ((-1, 422), (5, 201)):
            fecha = (ahora + timedelta(minutes=minutos)).isoformat()
            assert ana.pedir("POST", "/partidos", json={**DATOS, "fe_partido": fecha}).status_code == esperado

    def test_guarda_tal_cual_texto_con_sql(self, ana, base):
        lugar = "Campo'); DROP TABLE fut_partido; -- %(id)s"
        id_partido = ana.crear_partido(de_lugar=lugar)
        assert ana.get(f"/partidos/{id_partido}").json()["de_lugar"] == lugar
        assert len(base.consultar("SELECT * FROM fut_partido")) == 1

    def test_admite_emojis(self, ana):
        id_partido = ana.crear_partido(de_lugar="Campo ⚽🔥")
        assert ana.get(f"/partidos/{id_partido}").json()["de_lugar"] == "Campo ⚽🔥"

    def test_la_fecha_se_guarda_en_utc(self, ana):
        id_partido = ana.crear_partido(fe_partido="2030-07-01T20:00:00+02:00")
        assert ana.get(f"/partidos/{id_partido}").json()["fe_partido"] == "2030-07-01T18:00:00Z"

    @pytest.mark.parametrize("fecha", ["2030-05-01T18:00:00", "9999-12-31T23:59:59-05:00"])
    def test_rechaza_fechas_sin_zona_o_fuera_de_rango(self, ana, fecha):
        assert ana.pedir("POST", "/partidos", json={**DATOS, "fe_partido": fecha}).status_code == 422

    def test_si_no_se_puede_apuntar_al_creador_no_se_crea(self, ana, almacen, monkeypatch):
        def fallar(*_):
            raise ErrorBaseDatos("fallo provocado")

        for clase in (SalaRepositorio, SalasEnMemoria):
            monkeypatch.setattr(clase, "unir", fallar)
        assert ana.pedir("POST", "/partidos", json=DATOS).status_code == 500
        with almacen.transaccion() as datos:
            assert datos.partidos.listar(ana.id) == []


class TestVerPartidos:
    def test_la_lista_incluye_los_de_todos_y_mios_solo_los_propios(self, ana, leo):
        de_ana, de_leo = ana.crear_partido(), leo.crear_partido()
        assert {p["id_partido"] for p in ana.get("/partidos").json()} == {de_ana, de_leo}
        assert [p["id_partido"] for p in ana.get("/partidos/mios").json()] == [de_ana]

    def test_un_partido_eliminado_no_aparece(self, ana, partido, base):
        base.ejecutar("UPDATE fut_partido SET fl_eliminado = 1")
        assert ana.get("/partidos").json() == []
        assert ana.get(f"/partidos/{partido}").status_code == 404

    @pytest.mark.parametrize("url", ["/partidos", "/partidos/mios", "/partidos/proximos", "/partidos/jugados", "/partidos/1", "/partidos/1/sala", "/partidos/1/mensajes"])
    def test_hace_falta_iniciar_sesion(self, api, url):
        assert api.get(url).status_code == 401


class TestProximosYJugados:
    @staticmethod
    def _ids(jugador, lista):
        return [p["id_partido"] for p in jugador.get(f"/partidos/{lista}").json()]

    @staticmethod
    def _poner(almacen, id_partido, **cambios):
        """Deja un partido como si hubiera pasado, se hubiera llenado o cancelado."""
        with almacen.transaccion() as datos:
            conexion = datos.partidos._conexion
            for campo, valor in cambios.items():
                if hasattr(conexion, "partidos"):  # almacén en memoria
                    setattr(conexion.partidos[id_partido], campo, valor)
                else:
                    sql = f"UPDATE fut_partido SET {campo} = %(valor)s WHERE id_partido = %(id)s"
                    conexion.modificar(sql, {"valor": valor, "id": id_partido})

    def test_proximos_van_por_fecha_e_indican_si_estoy_apuntado(self, ana, leo):
        tarde = ana.crear_partido(fe_partido="2031-01-01T10:00:00Z")
        pronto = leo.crear_partido(fe_partido="2030-01-01T10:00:00Z")
        lista = ana.get("/partidos/proximos").json()
        assert [(p["id_partido"], p["fl_apuntado"]) for p in lista] == [(pronto, False), (tarde, True)]

    def test_crear_y_ver_indican_si_estoy_apuntado(self, ana, leo):
        creado = ana.pedir("POST", "/partidos", json=DATOS).json()
        assert creado["fl_apuntado"] is True
        assert leo.get(f"/partidos/{creado['id_partido']}").json()["fl_apuntado"] is False

    @pytest.mark.parametrize("cambio", [{"nm_plazas_libres": 0}, {"fe_cancelado": datetime(2026, 1, 1)}])
    def test_completos_y_cancelados_solo_los_ven_los_apuntados(self, ana, leo, partido, almacen, cambio):
        self._poner(almacen, partido, **cambio)
        assert self._ids(ana, "proximos") == [partido]
        assert self._ids(leo, "proximos") == []

    def test_los_pasados_solo_estan_en_jugados_de_los_apuntados(self, ana, leo, partido, almacen):
        self._poner(almacen, partido, fe_partido=datetime(2025, 1, 1))
        assert self._ids(ana, "proximos") == self._ids(leo, "proximos") == self._ids(leo, "jugados") == []
        assert self._ids(ana, "jugados") == [partido]

    def test_un_cancelado_nunca_pasa_a_jugados(self, ana, partido, almacen):
        self._poner(almacen, partido, fe_partido=datetime(2025, 1, 1), fe_cancelado=datetime(2024, 12, 1))
        assert self._ids(ana, "jugados") == []
