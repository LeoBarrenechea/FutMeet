import { api } from './client';
import { Usuario } from './types';

export async function getMe(): Promise<Usuario> {
  const res = await api.get<Usuario>('/usuarios/me');
  return res.data;
}

export async function updateMe(cambios: Partial<Usuario>): Promise<Usuario> {
  const res = await api.put<Usuario>('/usuarios/me', cambios);
  return res.data;
}
