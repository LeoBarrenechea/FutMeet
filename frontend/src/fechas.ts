/** Fechas en la hora local del móvil. La API las envía y recibe en UTC. */

export function formatearHora(fecha: Date): string {
  return fecha.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
}

export function mayuscula(texto: string): string {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

export function sumarDias(fecha: Date, dias: number): Date {
  return new Date(fecha.getFullYear(), fecha.getMonth(), fecha.getDate() + dias);
}

export function mismoDia(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

/** "Hoy", "Mañana" o "Viernes, 25 de diciembre" (con el año si no es el actual). */
export function nombrarDia(fecha: Date): string {
  const hoy = new Date();
  if (mismoDia(fecha, hoy)) return 'Hoy';
  if (mismoDia(fecha, sumarDias(hoy, 1))) return 'Mañana';
  const year = fecha.getFullYear() === hoy.getFullYear() ? undefined : 'numeric';
  return mayuscula(fecha.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year }));
}

/** Une el día de una fecha con la hora de otra. */
export function unirDiaYHora(dia: Date, hora: Date): Date {
  return new Date(dia.getFullYear(), dia.getMonth(), dia.getDate(), hora.getHours(), hora.getMinutes());
}
