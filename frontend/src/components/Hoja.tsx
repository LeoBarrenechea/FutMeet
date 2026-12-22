import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius, spacing } from '../theme';

interface Props {
  visible: boolean;
  titulo: string;
  texto: string;
  onCerrar: () => void;
  /** Los botones: primero el que confirma y después el que lo deja como estaba. */
  children: React.ReactNode;
}

/** Pregunta que sale desde abajo antes de hacer algo delicado. */
export function Hoja({ visible, titulo, texto, onCerrar, children }: Props) {
  const { bottom } = useSafeAreaInsets();
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCerrar} statusBarTranslucent navigationBarTranslucent>
      <View style={styles.fondo}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onCerrar} accessibilityLabel="Cerrar" />
        <View style={[styles.hoja, { paddingBottom: spacing.lg + bottom }]} accessibilityViewIsModal>
          <Text style={styles.titulo} accessibilityRole="header">
            {titulo}
          </Text>
          <Text style={styles.texto}>{texto}</Text>
          {children}
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, justifyContent: 'flex-end', backgroundColor: colors.overlay },
  hoja: { backgroundColor: colors.card, borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, padding: spacing.lg, gap: 12 },
  titulo: { color: colors.text, fontFamily: font.titulo, fontSize: font.sizes.xl },
  texto: { color: colors.textMuted, fontSize: font.sizes.md, lineHeight: 23, marginBottom: 6 },
});
