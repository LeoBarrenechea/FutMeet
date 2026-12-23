import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Pressable, StyleProp, StyleSheet, Text, ViewStyle } from 'react-native';

import { colors, font, radius, spacing } from '../theme';

interface Props {
  title: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
  /** `primary`: la acción de la pantalla. `danger`: borde rojo. `dangerSolid`: confirmar algo delicado. */
  variant?: 'primary' | 'secondary' | 'danger' | 'dangerSolid';
  icon?: keyof typeof Ionicons.glyphMap;
  style?: StyleProp<ViewStyle>;
}

const TEXTO = {
  primary: colors.text,
  secondary: colors.primary,
  danger: colors.danger,
  dangerSolid: colors.textOnPrimary,
};

export function Button({ title, onPress, loading, disabled, variant = 'primary', icon, style }: Props) {
  const color = TEXTO[variant];
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled || !!loading, busy: !!loading }}
      style={({ pressed }) => [styles.base, styles[variant], pressed && styles.pressed, disabled && styles.disabled, style]}
    >
      {loading ? (
        <ActivityIndicator color={color} />
      ) : (
        <>
          {icon ? <Ionicons name={icon} size={20} color={color} /> : null}
          <Text style={[styles.text, { color }]}>{title}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 52,
    borderRadius: radius.md,
    flexDirection: 'row',
    gap: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  primary: { backgroundColor: colors.accent },
  secondary: { borderWidth: 2, borderColor: colors.primary },
  danger: { borderWidth: 2, borderColor: colors.danger },
  dangerSolid: { backgroundColor: colors.danger },
  disabled: { opacity: 0.6 },
  pressed: { opacity: 0.8 },
  text: { fontSize: font.sizes.md, fontWeight: font.weights.bold, textAlign: 'center', flexShrink: 1 },
});
