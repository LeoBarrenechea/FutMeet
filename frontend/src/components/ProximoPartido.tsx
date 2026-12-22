import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Partido } from '../api/types';
import { formatearHora, nombrarDia } from '../fechas';
import { colors, font, spacing } from '../theme';
import { LineasCampo } from './LineasCampo';

/** El primer partido en el que estoy apuntado y sigue en pie. `proximos` ya viene por fecha. */
export function buscarMiProximo(proximos: Partido[]): Partido | undefined {
  return proximos.find((p) => p.fl_apuntado && !p.fe_cancelado);
}

export function ProximoPartido({ partido, onPress }: { partido: Partido; onPress: () => void }) {
  const fecha = new Date(partido.fe_partido);
  const libres = partido.nm_plazas_libres;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" style={({ pressed }) => [styles.caja, pressed && styles.pressed]}>
      <LineasCampo />
      <Text style={styles.texto}>Tu próximo partido</Text>
      <Text style={styles.hora}>{formatearHora(fecha)}</Text>
      <Text style={styles.texto}>{nombrarDia(fecha)}</Text>
      <Text style={styles.lugar}>{partido.de_lugar}</Text>
      <View style={styles.pie}>
        <View style={styles.apuntado}>
          <Ionicons name="checkmark" size={20} color={colors.textOnPrimary} />
          <Text style={styles.texto}>Apuntado</Text>
        </View>
        {libres === 0 ? (
          <Text style={styles.texto}>Completo</Text>
        ) : (
          <Text style={styles.texto}>
            {libres === 1 ? 'Falta ' : 'Faltan '}
            <Text style={styles.numero}>{libres}</Text>
          </Text>
        )}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  caja: { backgroundColor: colors.primaryDark, overflow: 'hidden', padding: spacing.lg },
  pressed: { opacity: 0.9 },
  texto: { color: colors.textOnPrimary, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  hora: { color: colors.textOnPrimary, fontFamily: font.titulo, fontSize: 68, lineHeight: 72 },
  lugar: { color: colors.textOnPrimary, fontSize: 19, fontWeight: font.weights.semibold, marginTop: spacing.sm },
  pie: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  apuntado: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  numero: { fontFamily: font.titulo, fontWeight: 'normal', fontSize: 26 },
});
