import pytest

from app.core.config import Settings, settings
from tests.apoyo import BaseDePruebas


class TestSeguro:
    def test_la_app_usa_la_base_de_pruebas(self, base):
        assert settings.DB_NAME == "futmeet_test"

    def test_se_niega_a_vaciar_la_base_real(self):
        with pytest.raises(RuntimeError):
            BaseDePruebas(Settings(DB_NAME="futmeet"))
