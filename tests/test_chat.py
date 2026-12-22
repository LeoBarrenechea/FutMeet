import pytest
from starlette.websockets import WebSocketDisconnect


class TestSala:
    def test_unirse_dos_veces_no_duplica(self, leo, partido):
        leo.pedir("POST", f"/partidos/{partido}/sala/unirse")
        sala = leo.pedir("POST", f"/partidos/{partido}/sala/unirse").json()
        assert sorted(m["de_usuario"] for m in sala["miembros"]) == ["ana", "leo"]  # Ana lo creó
        assert leo.get(f"/partidos/{partido}/sala").json() == sala

    def test_404_si_el_partido_no_existe(self, ana):
        assert ana.get("/partidos/999999/sala").status_code == 404
        assert ana.pedir("POST", "/partidos/999999/sala/unirse").status_code == 404


class TestMensajes:
    def test_llegan_a_todos_y_quedan_en_el_historial(self, ana, leo, partido):
        with ana.abrir_chat(partido) as chat_ana, leo.abrir_chat(partido) as chat_leo:
            chat_ana.send_json({"de_comentario": "  ¿Jugamos? ⚽🔥  "})
            recibido = chat_leo.receive_json()
            assert chat_ana.receive_json() == recibido
        assert recibido["de_comentario"] == "¿Jugamos? ⚽🔥"
        assert (recibido["id_usuario"], recibido["de_usuario"]) == (ana.id, "ana")
        assert leo.get(f"/partidos/{partido}/mensajes").json() == [recibido]

    def test_no_se_mezclan_entre_partidos(self, ana, leo, partido):
        otro = leo.crear_partido()
        with ana.abrir_chat(partido) as chat_ana, leo.abrir_chat(otro) as chat_leo:
            chat_ana.send_json({"de_comentario": "para el primero"})
            chat_ana.receive_json()
            chat_leo.send_json({"de_comentario": "para el segundo"})
            assert chat_leo.receive_json()["de_comentario"] == "para el segundo"

    def test_no_se_puede_firmar_como_otro(self, ana, leo, partido):
        with ana.abrir_chat(partido) as chat:
            chat.send_json({"de_comentario": "hola", "id_usuario": leo.id})
            assert chat.receive_json()["id_usuario"] == ana.id

    def test_ignora_los_vacios_y_recorta_los_largos(self, ana, partido):
        with ana.abrir_chat(partido) as chat:
            chat.send_json({"de_comentario": "   "})
            chat.send_json({"de_comentario": "x" * 400})
            assert chat.receive_json()["de_comentario"] == "x" * 300

    def test_el_historial_se_pide_por_partes(self, ana, partido):
        with ana.abrir_chat(partido) as chat:
            for texto in "abcde":
                chat.send_json({"de_comentario": texto})
                chat.receive_json()
        url = f"/partidos/{partido}/mensajes"
        ultimos = ana.get(url, params={"limit": 2}).json()
        assert [m["de_comentario"] for m in ultimos] == ["d", "e"]
        previos = ana.get(url, params={"limit": 2, "before": ultimos[0]["id_comentario"]}).json()
        assert [m["de_comentario"] for m in previos] == ["b", "c"]


class TestAccesoAlChat:
    @staticmethod
    def _codigo_de_rechazo(api, id_partido, protocolos):
        with pytest.raises(WebSocketDisconnect) as rechazo:
            with api.websocket_connect(f"/ws/partidos/{id_partido}/chat", subprotocols=protocolos):
                pass
        return rechazo.value.code

    def test_rechaza_a_quien_no_se_identifica(self, api, ana, partido):
        assert self._codigo_de_rechazo(api, partido, None) == 1008
        assert self._codigo_de_rechazo(api, partido, ["bearer", "basura"]) == 1008
        assert self._codigo_de_rechazo(api, partido, ["bearer", ana.token_renovacion]) == 1008

    def test_rechaza_un_partido_inexistente(self, api, ana):
        assert self._codigo_de_rechazo(api, 999999, ["bearer", ana.token]) == 1008

    @pytest.mark.xfail(reason="Pendiente: solo los apuntados deben leer el historial")
    def test_quien_no_esta_apuntado_no_lee_el_historial(self, leo, partido):
        assert leo.get(f"/partidos/{partido}/mensajes").status_code == 403

    @pytest.mark.xfail(reason="Pendiente: abrir el chat no debe apuntar a nadie")
    def test_abrir_el_chat_no_apunta_al_partido(self, ana, leo, partido):
        try:
            with leo.abrir_chat(partido):
                pass
        except WebSocketDisconnect:
            pass  # el rechazo es lo esperado cuando esté corregido
        miembros = ana.get(f"/partidos/{partido}/sala").json()["miembros"]
        assert "leo" not in [m["de_usuario"] for m in miembros]
