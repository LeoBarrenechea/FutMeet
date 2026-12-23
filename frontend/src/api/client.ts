import axios, { AxiosError, AxiosRequestConfig } from 'axios';

import { API_URL } from '../config';
import { tokenStore } from '../auth/tokenStore';

export const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: { 'Content-Type': 'application/json' },
});

// Callback que la capa de auth registra para reaccionar a un logout forzado
let onAuthFailure: (() => void) | null = null;
export function setOnAuthFailure(cb: (() => void) | null): void {
  onAuthFailure = cb;
}

// --- Request: adjunta el access token ---
api.interceptors.request.use(async (config) => {
  const token = await tokenStore.getAccess();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// --- Response: en 401 intenta refrescar una vez y reintenta ---
let refreshing: Promise<string | null> | null = null;

/**
 * Devuelve el token nuevo, o null si el servidor rechaza la sesión. Si no se
 * pudo preguntar (sin red o servidor caído), lanza el error: la sesión se conserva.
 */
async function refreshAccessToken(): Promise<string | null> {
  const refreshToken = await tokenStore.getRefresh();
  if (!refreshToken) return null;
  try {
    // Instancia limpia para no entrar en bucle de interceptores
    const res = await axios.post(
      `${API_URL}/auth/refresh`,
      { refresh_token: refreshToken },
      { timeout: 15000 },
    );
    const { access_token, refresh_token } = res.data;
    await tokenStore.save(access_token, refresh_token);
    return access_token as string;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response && error.response.status < 500) return null;
    throw error;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as AxiosRequestConfig & { _retry?: boolean };
    const status = error.response?.status;

    // En /auth/login, un 401 es una contraseña incorrecta, no una sesión caducada
    if (status === 401 && original && !original._retry && !original.url?.startsWith('/auth/')) {
      original._retry = true;
      refreshing ??= refreshAccessToken().finally(() => {
        refreshing = null;
      });
      const newToken = await refreshing;

      if (newToken) {
        original.headers = original.headers ?? {};
        (original.headers as any).Authorization = `Bearer ${newToken}`;
        return api(original);
      }

      // Refresh falló → sesión inválida
      await tokenStore.clear();
      onAuthFailure?.();
    }

    return Promise.reject(error);
  },
);
