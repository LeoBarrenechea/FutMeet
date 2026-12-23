import React from 'react';
import { KeyboardAvoidingView, StyleSheet } from 'react-native';

import { colors } from '../theme';

/** Pantalla completa. Encoge al abrirse el teclado para que no tape nada. */
export function Screen({ children }: { children: React.ReactNode }) {
  return (
    <KeyboardAvoidingView behavior="padding" style={styles.screen}>
      {children}
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: colors.bg } });
