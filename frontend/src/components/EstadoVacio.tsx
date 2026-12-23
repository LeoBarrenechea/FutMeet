import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { colors, font, spacing } from '../theme';
import { Balon } from './Balon';

/** Cuando no hay nada que mostrar o no se ha podido cargar. */
export function EstadoVacio({ titulo, texto, children }: { titulo: string; texto: string; children?: React.ReactNode }) {
  return (
    <View style={styles.caja}>
      <Balon size={88} color={colors.primary} />
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.texto}>{texto}</Text>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { alignItems: 'center', paddingVertical: 40, paddingHorizontal: spacing.xl },
  titulo: { color: colors.text, fontFamily: font.titulo, fontSize: font.sizes.xl, textAlign: 'center', marginTop: 12 },
  texto: { color: colors.textMuted, fontSize: font.sizes.md, textAlign: 'center', lineHeight: 23, marginTop: 6, marginBottom: spacing.lg },
});
