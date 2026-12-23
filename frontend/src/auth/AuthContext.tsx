import { useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

import * as authApi from '../api/auth';
import { setOnAuthFailure } from '../api/client';
import { RegistroPayload, Usuario } from '../api/types';
import { getMe } from '../api/usuarios';
import { tokenStore } from './tokenStore';

interface AuthState {
  usuario: Usuario | null;
  cargando: boolean; // true mientras se restaura la sesión al abrir
  sinConexion: boolean; // hay sesión guardada, pero no se ha podido comprobar
  reintentar: () => void;
  login: (email: string, contrasena: string) => Promise<void>;
  registrar: (payload: RegistroPayload) => Promise<void>;
  logout: () => Promise<void>;
  setUsuario: (usuario: Usuario) => void;
}

const AuthContext = createContext<AuthState | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [cargando, setCargando] = useState(true);
  const [sinConexion, setSinConexion] = useState(false);

  /** Olvida al usuario y sus datos, para que no los vea quien entre después. */
  const olvidar = useCallback(() => {
    setUsuario(null);
    queryClient.clear();
  }, [queryClient]);

  const logout = useCallback(async () => {
    await tokenStore.clear();
    olvidar();
  }, [olvidar]);

  const restaurar = useCallback(async () => {
    setCargando(true);
    setSinConexion(false);
    try {
      if (await tokenStore.getAccess()) setUsuario(await getMe());
    } catch (error) {
      if (isAxiosError(error) && error.response?.status !== 401) {
        setSinConexion(true); // el servidor no responde o falla: la sesión puede seguir siendo válida
      } else {
        await tokenStore.clear();
      }
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    setOnAuthFailure(olvidar);
    restaurar();
    return () => setOnAuthFailure(null);
  }, [olvidar, restaurar]);

  const login = useCallback(async (email: string, contrasena: string) => {
    const token = await authApi.login(email, contrasena);
    await tokenStore.save(token.access_token, token.refresh_token);
    setUsuario(await getMe());
  }, []);

  const registrar = useCallback(
    async (payload: RegistroPayload) => {
      await authApi.registrar(payload);
      await login(payload.de_email, payload.de_contrasena);
    },
    [login],
  );

  const value = useMemo(
    () => ({ usuario, cargando, sinConexion, reintentar: restaurar, login, registrar, logout, setUsuario }),
    [usuario, cargando, sinConexion, restaurar, login, registrar, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return ctx;
}
