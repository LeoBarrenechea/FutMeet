import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Posicion } from '../api/types';
import { colors, font, radius, spacing } from '../theme';

const POSICIONES: { valor: Posicion; etiqueta: string }[] = [
  { valor: 'delantero', etiqueta: 'Delantero' },
  { valor: 'medioCampo', etiqueta: 'Medio' },
  { valor: 'defensa', etiqueta: 'Defensa' },
  { valor: 'portero', etiqueta: 'Portero' },
  { valor: 'todas', etiqueta: 'Todas' },
];

interface Props {
  value: Posicion;
  onChange: (p: Posicion) => void;
  label?: string;
}

export function PosicionSelector({ value, onChange, label = 'Posición favorita' }: Props) {
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.chips}>
        {POSICIONES.map((p) => {
          const activa = value === p.valor;
          return (
            <Pressable
              key={p.valor}
              onPress={() => onChange(p.valor)}
              style={[styles.chip, activa && styles.chipActiva]}
            >
              <Text style={[styles.chipText, activa && styles.chipTextActiva]}>{p.etiqueta}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  label: {
    color: colors.text,
    fontSize: font.sizes.sm,
    fontWeight: font.weights.medium,
    marginBottom: spacing.sm,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginBottom: spacing.md },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.inputBg,
  },
  chipActiva: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { color: colors.textMuted, fontWeight: font.weights.medium },
  chipTextActiva: { color: colors.textOnPrimary },
});
