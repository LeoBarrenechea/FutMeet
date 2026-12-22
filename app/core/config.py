from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Base de datos
    DB_HOST: str = "localhost"
    DB_USER: str = "root"
    DB_PASS: str = ""
    DB_NAME: str = "futmeet"

    # JWT
    JWT_SECRET: str = "cambia-esto-por-un-secreto-largo-y-aleatorio"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60
    REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # App
    APP_NAME: str = "FutMeet API"
    DEBUG: bool = True
    CORS_ORIGINS: str = "*"  # separado por comas


settings = Settings()
