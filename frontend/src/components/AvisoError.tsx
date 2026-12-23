import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, font, radius } from '../theme';

/** Error de toda la pantalla, no de un campo concreto. */
export function AvisoError({ texto }: { texto?: string | null }) {
  if (!texto) return null;
  return (
    <View style={styles.aviso} accessibilityLiveRegion="assertive">
      <Ionicons name="alert-circle-outline" size={22} color={colors.dangerText} />
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  aviso: { flexDirection: 'row', gap: 10, backgroundColor: colors.dangerBg, borderRadius: radius.sm, padding: 12 },
  texto: { flex: 1, color: colors.dangerText, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
});
