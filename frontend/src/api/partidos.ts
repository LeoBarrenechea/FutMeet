import { api } from './client';
import { CrearPartidoPayload, Partido } from './types';

export async function partidosProximos(): Promise<Partido[]> {
  const res = await api.get<Partido[]>('/partidos/proximos');
  return res.data;
}

export async function partidosJugados(): Promise<Partido[]> {
  const res = await api.get<Partido[]>('/partidos/jugados');
  return res.data;
}

export async function crearPartido(payload: CrearPartidoPayload): Promise<Partido> {
  const res = await api.post<Partido>('/partidos', payload);
  return res.data;
}
