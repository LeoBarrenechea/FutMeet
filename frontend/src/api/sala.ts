import { api } from './client';
import { Comentario, Sala } from './types';

export async function unirseSala(idPartido: number): Promise<Sala> {
  const res = await api.post<Sala>(`/partidos/${idPartido}/sala/unirse`);
  return res.data;
}

export async function getSala(idPartido: number): Promise<Sala> {
  const res = await api.get<Sala>(`/partidos/${idPartido}/sala`);
  return res.data;
}

export async function getMensajes(
  idPartido: number,
  opts?: { limit?: number; before?: number },
): Promise<Comentario[]> {
  const res = await api.get<Comentario[]>(`/partidos/${idPartido}/mensajes`, {
    params: { limit: opts?.limit ?? 50, before: opts?.before },
  });
  return res.data;
}
