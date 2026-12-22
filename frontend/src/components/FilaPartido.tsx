import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Partido } from '../api/types';
import { formatearHora, nombrarDia } from '../fechas';
import { colors, font, spacing } from '../theme';

interface Props {
  partido: Partido;
  onPress: () => void;
  /** En "jugados": enseña el día y no las plazas. */
  jugado?: boolean;
  /** Enseña el día, cuando la lista no está agrupada por días. */
  conDia?: boolean;
}

export function FilaPartido({ partido, onPress, jugado, conDia }: Props) {
  const fecha = new Date(partido.fe_partido);
  const hora = formatearHora(fecha);
  const libres = partido.nm_plazas_libres;
  const cancelado = !!partido.fe_cancelado;
  const plazas = cancelado ? 'Cancelado' : libres === 0 ? 'Completo' : `${libres === 1 ? 'Falta' : 'Faltan'} ${libres}`;
  const detalle = jugado || conDia ? nombrarDia(fecha) : partido.de_pais;

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={[hora, partido.de_lugar, detalle, !jugado && plazas, partido.fl_apuntado && !jugado && 'Apuntado'].filter(Boolean).join(', ')}
      style={({ pressed }) => [styles.fila, pressed && styles.pressed]}
    >
      <Text style={[styles.hora, cancelado && styles.tachado]}>{hora}</Text>
      <View style={styles.centro}>
        <Text style={[styles.lugar, cancelado && styles.tachado]} numberOfLines={2}>
          {partido.de_lugar}
        </Text>
        {detalle ? <Text style={styles.detalle}>{detalle}</Text> : null}
        {partido.fl_apuntado && !jugado && !cancelado ? (
          <View style={styles.apuntado}>
            <Ionicons name="checkmark" size={18} color={colors.primary} />
            <Text style={styles.apuntadoTexto}>Apuntado</Text>
          </View>
        ) : null}
      </View>
      {jugado ? null : cancelado || libres === 0 ? (
        <Text style={[styles.estado, cancelado && styles.cancelado]}>{plazas}</Text>
      ) : (
        <View style={styles.faltan}>
          <Text style={styles.faltanTexto}>{libres === 1 ? 'Falta' : 'Faltan'}</Text>
          <Text style={styles.numero}>{libres}</Text>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 84,
    paddingVertical: 12,
    paddingHorizontal: spacing.lg,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  pressed: { backgroundColor: colors.cardMuted },
  hora: { minWidth: 70, color: colors.text, fontFamily: font.titulo, fontSize: 31 },
  centro: { flex: 1 },
  lugar: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.semibold, lineHeight: 21 },
  detalle: { color: colors.textMuted, fontSize: font.sizes.sm, marginTop: 2 },
  apuntado: { flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 2 },
  apuntadoTexto: { color: colors.primary, fontSize: font.sizes.sm, fontWeight: font.weights.bold },
  tachado: { color: colors.textMuted, textDecorationLine: 'line-through' },
  faltan: { minWidth: 66, alignItems: 'center' },
  faltanTexto: { color: colors.text, fontSize: 13 },
  numero: { color: colors.primary, fontFamily: font.titulo, fontSize: 36, lineHeight: 38 },
  estado: { minWidth: 66, textAlign: 'center', color: colors.primary, fontSize: font.sizes.sm, fontWeight: font.weights.bold },
  cancelado: { color: colors.danger },
});
