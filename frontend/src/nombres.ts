import { Usuario } from './api/types';

export function iniciales(nombre: string): string {
  const [primera = '', segunda] = nombre.trim().split(/\s+/);
  return (segunda ? primera.charAt(0) + segunda.charAt(0) : primera.slice(0, 2)).toUpperCase();
}

/** Nombre y apellido o, si no los ha puesto, el nombre de usuario. */
export function nombreCompleto(usuario: Usuario): string {
  return [usuario.de_nombre, usuario.de_apellido].filter(Boolean).join(' ') || usuario.de_usuario;
}
