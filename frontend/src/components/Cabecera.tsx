import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, spacing } from '../theme';
import { LineasCampo } from './LineasCampo';

interface Props {
  titulo?: string;
  subtitulo?: string;
  /** Muestra el logo sobre el campo, en vez de un título. */
  marca?: boolean;
  volver?: { texto: string; onPress: () => void };
  /** Pestañas u otro contenido pegado al borde inferior. */
  children?: React.ReactNode;
}

export function Cabecera({ titulo, subtitulo, marca, volver, children }: Props) {
  const { top } = useSafeAreaInsets();
  return (
    <View style={[styles.cabecera, { paddingTop: top + spacing.md }, !children && styles.sinPie]}>
      {marca ? <LineasCampo opacidad={0.11} /> : null}
      {volver ? (
        <Pressable onPress={volver.onPress} accessibilityRole="button" style={styles.volver}>
          <Ionicons name="arrow-back" size={22} color={colors.textOnPrimary} />
          <Text style={styles.volverTexto}>{volver.texto}</Text>
        </Pressable>
      ) : null}
      {marca ? (
        <View style={styles.marca} accessible accessibilityRole="image" accessibilityLabel="FutMeet">
          <Image source={require('../../assets/logo-dibujo.png')} style={styles.dibujo} />
          <Image source={require('../../assets/logo-nombre.png')} style={styles.nombre} />
        </View>
      ) : null}
      {titulo ? (
        <Text style={styles.titulo} accessibilityRole="header">
          {titulo}
        </Text>
      ) : null}
      {subtitulo ? <Text style={styles.subtitulo}>{subtitulo}</Text> : null}
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  cabecera: { backgroundColor: colors.primary, paddingHorizontal: spacing.lg, overflow: 'hidden' },
  sinPie: { paddingBottom: spacing.md },
  volver: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, alignSelf: 'flex-start' },
  volverTexto: { color: colors.textOnPrimary, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: spacing.sm },
  dibujo: { width: 86, height: 63 },
  nombre: { width: 150, height: 25.5 },
  titulo: { color: colors.textOnPrimary, fontFamily: font.titulo, fontSize: font.sizes.xxl },
  subtitulo: { color: colors.textOnPrimary, fontSize: font.sizes.md, marginTop: 2 },
});
