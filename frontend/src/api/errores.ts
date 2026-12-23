import { isAxiosError } from 'axios';

/**
 * Texto para mostrar cuando falla una petición. En los errores de validación el
 * servidor envía una lista en `detail`, que no se puede pintar en un <Text>.
 */
export function mensajeError(error: unknown, porDefecto: string): string {
  if (!isAxiosError(error)) return porDefecto;
  if (!error.response) return 'No hay conexión con el servidor. Inténtalo de nuevo.';

  const detalle: unknown = error.response.data?.detail;
  if (typeof detalle === 'string') return detalle;
  if (Array.isArray(detalle)) {
    // Los avisos propios llegan con este prefijo; los demás están en inglés
    const propio = detalle.find((d) => typeof d?.msg === 'string' && d.msg.startsWith('Value error, '));
    return propio ? propio.msg.replace('Value error, ', '') : 'Revisa los datos e inténtalo de nuevo.';
  }
  return porDefecto;
}
