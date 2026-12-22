import Constants from 'expo-constants';

/**
 * URL base del backend FastAPI.
 *
 * En desarrollo, cuando pruebas con Expo Go en el móvil, `localhost` apunta al
 * propio teléfono, no a tu PC. Por eso derivamos la IP de tu máquina de desarrollo
 * desde el `hostUri` que expone Expo (ej. "192.168.1.50:8081") y usamos el puerto
 * del backend.
 *
 * ⚠️ Arranca el backend escuchando en la red local:
 *    uvicorn app.main:app --host 0.0.0.0 --port 8000
 */
const BACKEND_PORT = 8000;

function getDevHost(): string {
  const hostUri =
    Constants.expoConfig?.hostUri ??
    (Constants as any).expoGoConfig?.hostUri ??
    (Constants as any).manifest?.debuggerHost;
  const host = hostUri?.split(':')[0];
  return host || 'localhost';
}

export const API_URL = __DEV__
  ? `http://${getDevHost()}:${BACKEND_PORT}`
  : 'https://TU-API-DE-PRODUCCION'; // TODO: URL de producción

// URL para WebSocket (chat): http -> ws, https -> wss
export const WS_URL = API_URL.replace(/^http/, 'ws');
