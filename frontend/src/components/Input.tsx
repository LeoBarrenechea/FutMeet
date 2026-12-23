import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

import { colors, font, radius, spacing } from '../theme';

interface Props extends TextInputProps {
  label: string;
  error?: string;
  /** Ayuda bajo el campo; el error la sustituye. */
  pista?: string;
  /** Oculta lo escrito y añade el botón para mostrarlo. */
  clave?: boolean;
}

export function Input({ label, error, pista, clave, style, ...rest }: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <Text style={styles.label}>{label}</Text>
      <View>
        <TextInput
          accessibilityLabel={label}
          accessibilityHint={error ?? pista}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={clave && !visible}
          autoCapitalize={clave ? 'none' : undefined}
          style={[styles.input, clave && styles.conBoton, !!error && styles.inputError, style]}
          {...rest}
        />
        {clave ? (
          <Pressable
            onPress={() => setVisible(!visible)}
            accessibilityRole="button"
            accessibilityLabel={visible ? 'Ocultar contraseña' : 'Mostrar contraseña'}
            style={styles.mostrar}
          >
            <Text style={styles.mostrarTexto}>{visible ? 'Ocultar' : 'Mostrar'}</Text>
          </Pressable>
        ) : null}
      </View>
      {error ? <ErrorCampo texto={error} /> : pista ? <Text style={styles.pista}>{pista}</Text> : null}
    </View>
  );
}

export function ErrorCampo({ texto }: { texto?: string }) {
  if (!texto) return null;
  return (
    <Text style={styles.error} accessibilityLiveRegion="polite">
      {texto}
    </Text>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold, marginBottom: 6 },
  input: {
    minHeight: 52,
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    paddingHorizontal: 14,
    fontSize: font.sizes.md,
    color: colors.text,
  },
  conBoton: { paddingRight: 92 },
  inputError: { borderColor: colors.danger, borderWidth: 2 },
  mostrar: { position: 'absolute', right: 0, top: 0, bottom: 0, justifyContent: 'center', paddingHorizontal: 14 },
  mostrarTexto: { color: colors.primary, fontSize: font.sizes.sm, fontWeight: font.weights.bold },
  pista: { color: colors.textMuted, fontSize: font.sizes.sm, marginTop: spacing.xs },
  error: { color: colors.danger, fontSize: font.sizes.sm, fontWeight: font.weights.semibold, marginTop: spacing.xs },
});
