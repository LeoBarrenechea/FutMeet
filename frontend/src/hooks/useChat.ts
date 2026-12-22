import { useCallback, useEffect, useRef, useState } from 'react';

import { getMensajes } from '../api/sala';
import { Comentario } from '../api/types';
import { tokenStore } from '../auth/tokenStore';
import { WS_URL } from '../config';

interface ChatState {
  mensajes: Comentario[];
  conectado: boolean;
  cargandoHistorial: boolean;
  enviar: (texto: string) => boolean;
}

/**
 * Gestiona el chat en tiempo real de un partido:
 * - Carga el historial por REST.
 * - Abre un WebSocket (token en el subprotocolo, no en la URL).
 * - Reconecta automáticamente si se cae.
 * El servidor reenvía cada mensaje a todos (incluido el emisor), así que no
 * hacemos actualización optimista; deduplicamos por id_comentario.
 */
export function useChat(idPartido: number): ChatState {
  const [mensajes, setMensajes] = useState<Comentario[]>([]);
  const [conectado, setConectado] = useState(false);
  const [cargandoHistorial, setCargandoHistorial] = useState(true);
  const wsRef = useRef<WebSocket | null>(null);

  const anadir = useCallback((nuevo: Comentario) => {
    setMensajes((prev) =>
      prev.some((m) => m.id_comentario === nuevo.id_comentario) ? prev : [...prev, nuevo],
    );
  }, []);

  // Historial
  useEffect(() => {
    let activo = true;
    setCargandoHistorial(true);
    getMensajes(idPartido)
      .then((h) => {
        if (activo) setMensajes(h);
      })
      .catch(() => {})
      .finally(() => {
        if (activo) setCargandoHistorial(false);
      });
    return () => {
      activo = false;
    };
  }, [idPartido]);

  // WebSocket
  useEffect(() => {
    let cerradoPorNosotros = false;
    let reconnectTimer: ReturnType<typeof setTimeout>;

    async function connect() {
      const token = await tokenStore.getAccess();
      if (!token) return;

      const ws = new WebSocket(`${WS_URL}/ws/partidos/${idPartido}/chat`, ['bearer', token]);
      wsRef.current = ws;

      ws.onopen = () => setConectado(true);
      ws.onmessage = (e) => {
        try {
          anadir(JSON.parse(e.data as string) as Comentario);
        } catch {
          // ignorar mensajes no-JSON
        }
      };
      ws.onclose = () => {
        setConectado(false);
        if (!cerradoPorNosotros) {
          reconnectTimer = setTimeout(connect, 2000);
        }
      };
      ws.onerror = () => {
        ws.close();
      };
    }

    connect();
    return () => {
      cerradoPorNosotros = true;
      clearTimeout(reconnectTimer);
      wsRef.current?.close();
    };
  }, [idPartido, anadir]);

  const enviar = useCallback((texto: string): boolean => {
    const ws = wsRef.current;
    const limpio = texto.trim();
    if (!limpio || !ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify({ de_comentario: limpio }));
    return true;
  }, []);

  return { mensajes, conectado, cargandoHistorial, enviar };
}
