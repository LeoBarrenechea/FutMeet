import pytest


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

    @pytest.mark.parametrize("datos", [{}, {"de_lugar": ""}, {"de_lugar": "x" * 251}, {"de_lugar": "A", "fe_partido": "ayer"}])
    def test_rechaza_datos_no_validos(self, ana, datos):
        assert ana.pedir("POST", "/partidos", json=datos).status_code == 422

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
        assert ana.pedir("POST", "/partidos", json={"de_lugar": "Campo", "fe_partido": fecha}).status_code == 422

    @pytest.mark.xfail(reason="Pendiente: la fecha debe ser obligatoria")
    def test_exige_la_fecha(self, ana):
        assert ana.pedir("POST", "/partidos", json={"de_lugar": "Campo"}).status_code == 422


class TestVerPartidos:
    def test_la_lista_incluye_los_de_todos_y_mios_solo_los_propios(self, ana, leo):
        de_ana, de_leo = ana.crear_partido(), leo.crear_partido()
        assert {p["id_partido"] for p in ana.get("/partidos").json()} == {de_ana, de_leo}
        assert [p["id_partido"] for p in ana.get("/partidos/mios").json()] == [de_ana]

    def test_un_partido_eliminado_no_aparece(self, ana, partido, base):
        base.ejecutar("UPDATE fut_partido SET fl_eliminado = 1")
        assert ana.get("/partidos").json() == []
        assert ana.get(f"/partidos/{partido}").status_code == 404

    @pytest.mark.parametrize("url", ["/partidos", "/partidos/mios", "/partidos/1", "/partidos/1/sala", "/partidos/1/mensajes"])
    def test_hace_falta_iniciar_sesion(self, api, url):
        assert api.get(url).status_code == 401
