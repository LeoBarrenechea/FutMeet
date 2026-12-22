import React from 'react';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, spacing } from '../theme';

/** Zona fija de abajo con la acción principal. En las pestañas, la barra ya deja el margen del sistema. */
export function PieAccion({ children, enPestanas }: { children: React.ReactNode; enPestanas?: boolean }) {
  const { bottom } = useSafeAreaInsets();
  return <View style={[styles.pie, { paddingBottom: 12 + (enPestanas ? 0 : bottom) }]}>{children}</View>;
}

const styles = StyleSheet.create({
  pie: { backgroundColor: colors.card, borderTopWidth: 1, borderTopColor: colors.border, paddingHorizontal: spacing.lg, paddingTop: 12 },
});
