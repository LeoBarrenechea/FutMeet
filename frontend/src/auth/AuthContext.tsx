import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useCallback,
} from 'react';

import * as authApi from '../api/auth';
import { getMe } from '../api/usuarios';
import { setOnAuthFailure } from '../api/client';
import { tokenStore } from './tokenStore';
import { RegistroPayload, Usuario } from '../api/types';

interface AuthState {
  usuario: Usuario | null;
  cargando: boolean; // true mientras se restaura la sesión al abrir
  login: (email: string, contrasena: string) => Promise<void>;
  registrar: (payload: RegistroPayload) => Promise<void>;
  logout: () => Promise<void>;
  refrescarUsuario: () => Promise<void>;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);

  const logout = useCallback(async () => {
    await tokenStore.clear();
    setUsuario(null);
  }, []);

  // Restaurar sesión al abrir la app
  useEffect(() => {
    setOnAuthFailure(() => setUsuario(null));
    (async () => {
      try {
        const token = await tokenStore.getAccess();
        if (token) {
          const me = await getMe();
          setUsuario(me);
        }
      } catch {
        await tokenStore.clear();
      } finally {
        setCargando(false);
      }
    })();
    return () => setOnAuthFailure(null);
  }, []);

  const login = useCallback(async (email: string, contrasena: string) => {
    const token = await authApi.login(email, contrasena);
    await tokenStore.save(token.access_token, token.refresh_token);
    const me = await getMe();
    setUsuario(me);
  }, []);

  const registrar = useCallback(async (payload: RegistroPayload) => {
    await authApi.registrar(payload);
    // Auto-login tras registrarse
    const token = await authApi.login(payload.de_email, payload.de_contrasena);
    await tokenStore.save(token.access_token, token.refresh_token);
    const me = await getMe();
    setUsuario(me);
  }, []);

  const refrescarUsuario = useCallback(async () => {
    const me = await getMe();
    setUsuario(me);
  }, []);

  const value = useMemo(
    () => ({ usuario, cargando, login, registrar, logout, refrescarUsuario }),
    [usuario, cargando, login, registrar, logout, refrescarUsuario],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
