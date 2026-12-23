export type Posicion =
  | 'delantero'
  | 'medioCampo'
  | 'defensa'
  | 'portero'
  | 'todas';

export interface Usuario {
  id_usuario: number;
  de_usuario: string;
  de_email: string;
  de_nombre?: string | null;
  de_apellido?: string | null;
  de_pos_fav: Posicion;
  de_pais?: string | null;
}

export interface Token {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface Partido {
  id_partido: number;
  id_usuario_creador: number;
  de_lugar: string;
  de_pais?: string | null;
  fe_partido: string; // UTC
  nm_plazas_libres: number; // por cubrir ahora; no cuenta al creador
  fe_cancelado?: string | null;
  fl_apuntado: boolean; // si lo está quien ha iniciado sesión
  fe_creado?: string | null;
}

export interface RegistroPayload {
  de_usuario: string;
  de_email: string;
  de_contrasena: string;
  de_nombre?: string;
  de_apellido?: string;
  de_pos_fav?: Posicion;
  de_pais?: string;
}

export interface CrearPartidoPayload {
  de_lugar: string;
  fe_partido: string; // UTC, de toISOString()
  nm_plazas_libres: number;
}

export interface Miembro {
  id_usuario: number;
  de_usuario: string;
  de_nombre?: string | null;
  fe_union?: string | null;
}

export interface Sala {
  id_sala: number;
  id_partido: number;
  miembros: Miembro[];
}

export interface Comentario {
  id_comentario: number;
  id_sala: number;
  id_usuario: number;
  de_usuario: string;
  de_nombre?: string | null;
  de_comentario: string;
  fe_creado?: string | null;
}
