"""Clases de apoyo para las pruebas."""
import os
from pathlib import Path

import mysql.connector

RAIZ = Path(__file__).resolve().parent.parent
SECRETO = "secreto-solo-para-pruebas-de-mas-de-32-caracteres"


class BaseDePruebas:
    """Crea, vacía y consulta la base de datos de pruebas."""

    def __init__(self, config) -> None:
        # Seguro: aquí se borran tablas, así que jamás sobre una base que no sea de pruebas
        if not config.DB_NAME.endswith("_test"):
            raise RuntimeError(f"'{config.DB_NAME}' no es una base de pruebas: no se ejecuta nada")
        self._nombre = config.DB_NAME
        self._conexion = mysql.connector.connect(
            host=config.DB_HOST, user=config.DB_USER, password=config.DB_PASS, autocommit=True
        )
        self._cursor = self._conexion.cursor(dictionary=True)
        self._tablas: list[str] = []

    def recrear(self) -> None:
        """Deja la base con las tablas recién creadas."""
        self._cursor.execute(f"CREATE DATABASE IF NOT EXISTS `{self._nombre}` CHARACTER SET utf8mb4")
        self._cursor.execute(f"USE `{self._nombre}`")
        self._cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
        for tabla in self._listar_tablas():
            self._cursor.execute(f"DROP TABLE `{tabla}`")
        # ESQUEMA_PRUEBAS permite probar con otro esquema, por ejemplo una copia del real
        self._ejecutar_archivo(Path(os.getenv("ESQUEMA_PRUEBAS", RAIZ / "db" / "schema.sql")))
        self._cursor.execute("SET FOREIGN_KEY_CHECKS = 0")
        self._tablas = self._listar_tablas()

    def vaciar(self) -> None:
        for tabla in self._tablas:
            self._cursor.execute(f"DELETE FROM `{tabla}`")

    def consultar(self, sql: str, params: tuple = ()) -> list[dict]:
        self._cursor.execute(sql, params)
        return self._cursor.fetchall()

    def ejecutar(self, sql: str, params: tuple = ()) -> None:
        self._cursor.execute(sql, params)

    def cerrar(self) -> None:
        self._conexion.close()

    def _listar_tablas(self) -> list[str]:
        self._cursor.execute("SHOW TABLES")
        return [next(iter(fila.values())) for fila in self._cursor.fetchall()]

    def _ejecutar_archivo(self, ruta: Path) -> None:
        lineas = ruta.read_text(encoding="utf-8").splitlines()
        sql = "\n".join(linea for linea in lineas if not linea.startswith("--"))
        for sentencia in sql.split(";\n"):
            if sentencia.strip(" ;\n"):
                self._cursor.execute(sentencia.strip(" ;\n"))


class Jugador:
    """Usuario registrado y con sesión iniciada, que usa la API como la app móvil."""

    CONTRASENA = "clave-de-prueba"

    def __init__(self, api, nombre: str) -> None:
        self._api = api
        self.usuario = nombre
        self.email = f"{nombre}@ejemplo.com"
        alta = api.post("/auth/register", json=self.datos_registro(nombre))
        assert alta.status_code == 201, alta.text
        self.id = alta.json()["id_usuario"]
        acceso = api.post("/auth/login", json={"email": self.email, "contrasena": self.CONTRASENA})
        self.token = acceso.json()["access_token"]
        self.token_renovacion = acceso.json()["refresh_token"]

    @classmethod
    def datos_registro(cls, nombre: str, **cambios) -> dict:
        return {
            "de_usuario": nombre,
            "de_email": f"{nombre}@ejemplo.com",
            "de_contrasena": cls.CONTRASENA,
            "de_nombre": nombre.capitalize(),
            **cambios,
        }

    def pedir(self, metodo: str, url: str, **opciones):
        return self._api.request(metodo, url, headers={"Authorization": f"Bearer {self.token}"}, **opciones)

    def get(self, url: str, **opciones):
        return self.pedir("GET", url, **opciones)

    def crear_partido(self, **cambios) -> int:
        datos = {"de_lugar": "Campo Norte", "fe_partido": "2030-05-01T18:00:00Z", "nm_plazas_libres": 5, **cambios}
        respuesta = self.pedir("POST", "/partidos", json=datos)
        assert respuesta.status_code == 201, respuesta.text
        return respuesta.json()["id_partido"]

    def abrir_chat(self, id_partido: int):
        return self._api.websocket_connect(f"/ws/partidos/{id_partido}/chat", subprotocols=["bearer", self.token])
