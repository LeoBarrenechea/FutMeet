from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.core.config import settings
from tests.apoyo import Jugador


class TestRegistro:
    def test_crea_el_usuario_sin_devolver_la_contrasena(self, api, base):
        respuesta = api.post("/auth/register", json=Jugador.datos_registro("ana"))
        assert respuesta.status_code == 201
        assert respuesta.json()["de_usuario"] == "ana"
        assert "de_contrasena" not in respuesta.json()

        guardada = base.consultar("SELECT de_contrasena FROM fut_usuario")[0]["de_contrasena"]
        assert guardada.startswith("$2") and Jugador.CONTRASENA not in guardada

    def test_rechaza_email_y_usuario_repetidos(self, api, ana):
        mismo_email = Jugador.datos_registro("otra", de_email=ana.email)
        mismo_usuario = Jugador.datos_registro("ana", de_email="otra@ejemplo.com")
        assert api.post("/auth/register", json=mismo_email).status_code == 409
        assert api.post("/auth/register", json=mismo_usuario).status_code == 409

    @pytest.mark.parametrize("cambio", [
        {"de_email": "no-es-un-email"},
        {"de_usuario": "ab"},
        {"de_contrasena": "corta"},
        {"de_contrasena": "x" * 73},
        {"de_pos_fav": "entrenador"},
    ])
    def test_rechaza_datos_no_validos(self, api, cambio):
        assert api.post("/auth/register", json=Jugador.datos_registro("ana", **cambio)).status_code == 422

    def test_el_email_no_distingue_mayusculas(self, api, ana):
        repetido = Jugador.datos_registro("otra", de_email="ANA@ejemplo.com")
        assert api.post("/auth/register", json=repetido).status_code == 409

    def test_admite_un_email_largo(self, api):
        largo = Jugador.datos_registro("ana", de_email="a" * 50 + "@ejemplo.com")
        assert api.post("/auth/register", json=largo).status_code == 201


class TestLogin:
    def test_entra_con_los_datos_correctos(self, ana):
        assert ana.get("/usuarios/me").json()["id_usuario"] == ana.id

    def test_no_revela_si_falla_el_email_o_la_contrasena(self, api, ana):
        mala = api.post("/auth/login", json={"email": ana.email, "contrasena": "incorrecta"})
        nadie = api.post("/auth/login", json={"email": "nadie@ejemplo.com", "contrasena": "incorrecta"})
        assert mala.status_code == nadie.status_code == 401
        assert mala.json() == nadie.json()

    def test_una_cuenta_eliminada_no_entra_ni_conserva_la_sesion(self, api, base, ana):
        base.ejecutar("UPDATE fut_usuario SET fl_eliminado = 1 WHERE id_usuario = %s", (ana.id,))
        acceso = api.post("/auth/login", json={"email": ana.email, "contrasena": ana.CONTRASENA})
        assert acceso.status_code == 401
        assert ana.get("/usuarios/me").status_code == 401


class TestTokens:
    @staticmethod
    def _firmar(id_usuario, secreto=settings.JWT_SECRET, minutos=5, algoritmo="HS256"):
        caduca = datetime.now(timezone.utc) + timedelta(minutes=minutos)
        return jwt.encode({"sub": str(id_usuario), "type": "access", "exp": caduca}, secreto, algorithm=algoritmo)

    def _estado(self, api, token):
        return api.get("/usuarios/me", headers={"Authorization": f"Bearer {token}"}).status_code

    def test_solo_acepta_tokens_propios_y_vigentes(self, api, ana):
        assert self._estado(api, self._firmar(ana.id)) == 200
        assert self._estado(api, self._firmar(ana.id, minutos=-1)) == 401
        assert self._estado(api, self._firmar(ana.id, secreto="otro-secreto-de-mas-de-32-caracteres!")) == 401
        assert self._estado(api, self._firmar(ana.id, secreto=None, algoritmo="none")) == 401
        assert self._estado(api, "basura") == 401
        assert api.get("/usuarios/me").status_code == 401

    def test_renueva_la_sesion(self, api, ana):
        respuesta = api.post("/auth/refresh", json={"refresh_token": ana.token_renovacion})
        assert respuesta.status_code == 200
        assert self._estado(api, respuesta.json()["access_token"]) == 200

    def test_cada_token_sirve_solo_para_lo_suyo(self, api, ana):
        assert api.post("/auth/refresh", json={"refresh_token": ana.token}).status_code == 401
        assert self._estado(api, ana.token_renovacion) == 401

    @pytest.mark.xfail(reason="Pendiente: la renovación no comprueba si el usuario sigue existiendo")
    def test_una_cuenta_eliminada_no_renueva_la_sesion(self, api, base, ana):
        base.ejecutar("UPDATE fut_usuario SET fl_eliminado = 1 WHERE id_usuario = %s", (ana.id,))
        assert api.post("/auth/refresh", json={"refresh_token": ana.token_renovacion}).status_code == 401
