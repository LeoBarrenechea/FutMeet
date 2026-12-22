import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Partido } from '../api/types';
import { Card } from './Card';
import { colors, font, spacing } from '../theme';

function formatFecha(iso?: string | null): string {
  if (!iso) return 'Sin fecha';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return 'Sin fecha';
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function PartidoItem({
  partido,
  onPress,
}: {
  partido: Partido;
  onPress?: () => void;
}) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && styles.pressed}>
      <Card style={styles.card}>
        <View style={styles.row}>
          <View style={styles.left}>
            <Text style={styles.fecha}>{formatFecha(partido.fe_partido ?? partido.fe_creado)}</Text>
            <Text style={styles.lugar}>{partido.de_lugar}</Text>
            {partido.de_pais ? <Text style={styles.pais}>{partido.de_pais}</Text> : null}
          </View>
          <Ionicons name="chevron-forward" size={22} color={colors.textMuted} />
        </View>
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginBottom: spacing.md },
  pressed: { opacity: 0.7 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  left: { flex: 1 },
  fecha: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold },
  lugar: { color: colors.textMuted, fontSize: font.sizes.md, marginTop: 2 },
  pais: { color: colors.placeholder, fontSize: font.sizes.sm, marginTop: 2 },
});
