import pytest


class TestPerfil:
    def test_guarda_los_cambios(self, ana):
        cambios = {"de_nombre": "Eva", "de_pais": "España", "de_pos_fav": "portero"}
        respuesta = ana.pedir("PUT", "/usuarios/me", json=cambios)
        assert respuesta.status_code == 200
        assert cambios.items() <= respuesta.json().items()
        assert ana.get("/usuarios/me").json() == respuesta.json()

    def test_no_deja_cambiar_campos_protegidos(self, ana, almacen):
        ana.pedir("PUT", "/usuarios/me", json={"de_email": "otro@ejemplo.com", "id_usuario": 99})
        with almacen.transaccion() as datos:
            assert datos.usuarios.buscar_por_id(ana.id).de_email == ana.email
            assert datos.usuarios.buscar_por_id(99) is None

    def test_solo_cambia_el_perfil_propio(self, ana, leo):
        ana.pedir("PUT", "/usuarios/me", json={"de_nombre": "Eva"})
        assert leo.get("/usuarios/me").json()["de_nombre"] == "Leo"

    @pytest.mark.parametrize("campo", ["de_nombre", "de_apellido", "de_pais"])
    def test_permite_vaciar_un_campo(self, ana, campo):
        ana.pedir("PUT", "/usuarios/me", json={campo: "algo"})
        ana.pedir("PUT", "/usuarios/me", json={campo: None})
        assert ana.get("/usuarios/me").json()[campo] is None

    def test_lo_que_no_se_envia_no_cambia(self, ana):
        ana.pedir("PUT", "/usuarios/me", json={"de_pais": "España"})
        assert ana.get("/usuarios/me").json()["de_nombre"] == "Ana"

    def test_la_posicion_no_se_puede_vaciar(self, ana):
        ana.pedir("PUT", "/usuarios/me", json={"de_pos_fav": "portero"})
        ana.pedir("PUT", "/usuarios/me", json={"de_pos_fav": None})
        assert ana.get("/usuarios/me").json()["de_pos_fav"] == "portero"


class TestOtroJugador:
    def test_se_puede_ver_su_perfil(self, ana, leo):
        assert ana.get(f"/usuarios/{leo.id}").json()["de_usuario"] == "leo"

    def test_404_si_no_existe(self, ana):
        assert ana.get("/usuarios/999999").status_code == 404

    def test_nunca_incluye_la_contrasena(self, ana, leo):
        assert "de_contrasena" not in ana.get(f"/usuarios/{leo.id}").json()

    def test_no_muestra_su_email(self, ana, leo):
        assert "de_email" not in ana.get(f"/usuarios/{leo.id}").json()
