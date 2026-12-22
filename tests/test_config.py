"""El servidor no debe arrancar sin un secreto de sesión seguro."""
import secrets

import pytest
from pydantic import ValidationError

from app.core.config import Settings


@pytest.fixture(autouse=True)
def sin_secreto_del_entorno(monkeypatch):
    monkeypatch.delenv("JWT_SECRET", raising=False)


def test_sin_secreto_no_arranca():
    with pytest.raises(ValidationError, match="JWT_SECRET falta"):
        Settings(_env_file=None)


@pytest.mark.parametrize(
    "secreto",
    [
        "",
        " " * 40,
        "demasiado-corto",
        "cambia-esto-por-un-secreto-largo-y-aleatorio",
        "genera-un-secreto-largo-y-aleatorio",
    ],
)
def test_secreto_inseguro_no_arranca(secreto):
    with pytest.raises(ValidationError, match="JWT_SECRET falta"):
        Settings(_env_file=None, JWT_SECRET=secreto)


def test_el_aviso_no_muestra_el_secreto():
    with pytest.raises(ValidationError) as error:
        Settings(_env_file=None, JWT_SECRET="corto-y-privado")
    assert "corto-y-privado" not in str(error.value)


def test_secreto_generado_es_valido():
    secreto = secrets.token_urlsafe(48)
    assert Settings(_env_file=None, JWT_SECRET=secreto).JWT_SECRET == secreto
