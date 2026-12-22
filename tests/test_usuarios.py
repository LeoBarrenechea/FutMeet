import pytest


class TestPerfil:
    def test_guarda_los_cambios(self, ana):
        cambios = {"de_nombre": "Eva", "de_pais": "España", "de_pos_fav": "portero"}
        respuesta = ana.pedir("PUT", "/usuarios/me", json=cambios)
        assert respuesta.status_code == 200
        assert cambios.items() <= respuesta.json().items()
        assert ana.get("/usuarios/me").json() == respuesta.json()

    def test_no_deja_cambiar_campos_protegidos(self, ana, base):
        ana.pedir("PUT", "/usuarios/me", json={"de_email": "otro@ejemplo.com", "fl_activo": 0, "id_usuario": 99})
        fila = base.consultar("SELECT id_usuario, de_email, fl_activo FROM fut_usuario")[0]
        assert fila == {"id_usuario": ana.id, "de_email": ana.email, "fl_activo": 1}

    def test_solo_cambia_el_perfil_propio(self, ana, leo):
        ana.pedir("PUT", "/usuarios/me", json={"de_nombre": "Eva"})
        assert leo.get("/usuarios/me").json()["de_nombre"] == "Leo"

    @pytest.mark.xfail(reason="Pendiente: hoy se ignoran los campos vacíos")
    def test_permite_vaciar_un_campo(self, ana):
        ana.pedir("PUT", "/usuarios/me", json={"de_nombre": None})
        assert ana.get("/usuarios/me").json()["de_nombre"] is None


class TestOtroJugador:
    def test_se_puede_ver_su_perfil(self, ana, leo):
        assert ana.get(f"/usuarios/{leo.id}").json()["de_usuario"] == "leo"

    def test_404_si_no_existe(self, ana):
        assert ana.get("/usuarios/999999").status_code == 404

    def test_nunca_incluye_la_contrasena(self, ana, leo):
        assert "de_contrasena" not in ana.get(f"/usuarios/{leo.id}").json()

    @pytest.mark.xfail(reason="Pendiente: el email de otros jugadores no debe ser visible")
    def test_no_muestra_su_email(self, ana, leo):
        assert "de_email" not in ana.get(f"/usuarios/{leo.id}").json()
