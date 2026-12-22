import { api } from './client';
import { CrearPartidoPayload, Partido } from './types';

export async function listarPartidos(): Promise<Partido[]> {
  const res = await api.get<Partido[]>('/partidos');
  return res.data;
}

export async function misPartidos(): Promise<Partido[]> {
  const res = await api.get<Partido[]>('/partidos/mios');
  return res.data;
}

export async function crearPartido(payload: CrearPartidoPayload): Promise<Partido> {
  const res = await api.post<Partido>('/partidos', payload);
  return res.data;
}
