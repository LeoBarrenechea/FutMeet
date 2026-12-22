from pydantic import Field, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # hide_input_in_errors: los avisos de error no muestran contraseñas ni secretos
    model_config = SettingsConfigDict(env_file=".env", extra="ignore", hide_input_in_errors=True)

    # Base de datos
    DB_HOST: str = "localhost"
    DB_USER: str = "root"
    DB_PASS: str = ""
    DB_NAME: str = "futmeet"

    # JWT
    JWT_SECRET: str = Field(default="", validate_default=True)  # obligatorio: firma las sesiones
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # App
    APP_NAME: str = "FutMeet API"
    DEBUG: bool = True
    CORS_ORIGINS: str = "*"  # separado por comas

    @field_validator("JWT_SECRET")
    @classmethod
    def _exigir_secreto_seguro(cls, valor: str) -> str:
        """Sin un secreto propio, cualquiera podría fabricar sesiones de otros usuarios."""
        de_ejemplo = any(palabra in valor.lower() for palabra in ("cambia", "change", "genera", "aleatorio"))
        if len(valor.strip()) < 32 or de_ejemplo:
            raise ValueError(
                "JWT_SECRET falta, tiene menos de 32 caracteres o es un texto de ejemplo. Genera uno con: "
                'python -c "import secrets; print(secrets.token_urlsafe(48))" y ponlo en el archivo .env'
            )
        return valor
