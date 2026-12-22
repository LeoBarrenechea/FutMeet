import { api } from './client';
import { RegistroPayload, Token, Usuario } from './types';

export async function login(email: string, contrasena: string): Promise<Token> {
  const res = await api.post<Token>('/auth/login', { email, contrasena });
  return res.data;
}

export async function registrar(payload: RegistroPayload): Promise<Usuario> {
  const res = await api.post<Usuario>('/auth/register', payload);
  return res.data;
}
