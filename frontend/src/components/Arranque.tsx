import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, ActivityIndicator, Animated, Easing, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, spacing } from '../theme';
import { Button } from './Button';
import { LineasCampo } from './LineasCampo';

interface Props {
  sinConexion: boolean;
  onReintentar: () => void;
  /** Al acabar la entrada del logo. */
  onListo: () => void;
}

/** Primera pantalla: el logo entra como un disparo mientras se comprueba la sesión. */
export function Arranque({ sinConexion, onReintentar, onListo }: Props) {
  const { bottom } = useSafeAreaInsets();
  const dibujo = useRef(new Animated.Value(0)).current;
  const nombre = useRef(new Animated.Value(0)).current;
  const [quieto, setQuieto] = useState(false);

  useEffect(() => {
    let activo = true;
    const terminar = () => {
      if (!activo) return;
      setQuieto(true);
      onListo();
    };
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reducido) => {
        if (!activo) return;
        Animated.sequence([
          Animated.timing(dibujo, { toValue: 1, duration: reducido ? 0 : 700, easing: Easing.out(Easing.cubic), useNativeDriver: true }),
          Animated.timing(nombre, { toValue: 1, duration: reducido ? 0 : 300, useNativeDriver: true }),
          Animated.delay(300),
        ]).start(terminar);
      });
    return () => {
      activo = false;
    };
  }, [dibujo, nombre, onListo]);

  return (
    <View style={styles.fondo}>
      <LineasCampo tipo="vertical" />
      <View accessible accessibilityRole="image" accessibilityLabel="FutMeet" style={styles.logo}>
        <Animated.Image
          source={require('../../assets/logo-dibujo.png')}
          style={[
            styles.dibujo,
            {
              transform: [
                { translateX: dibujo.interpolate({ inputRange: [0, 1], outputRange: [-320, 0] }) },
                { translateY: dibujo.interpolate({ inputRange: [0, 1], outputRange: [180, 0] }) },
              ],
            },
          ]}
        />
        <Animated.Image source={require('../../assets/logo-nombre.png')} style={[styles.nombre, { opacity: nombre }]} />
      </View>
      <View style={[styles.pie, { bottom: bottom + spacing.xl }]}>
        {sinConexion ? (
          <>
            <Text style={styles.texto} accessibilityLiveRegion="polite">
              No hay conexión con el servidor
            </Text>
            <Button title="Reintentar" onPress={onReintentar} />
          </>
        ) : quieto ? (
          <ActivityIndicator color={colors.textOnPrimary} accessibilityLabel="Cargando" />
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fondo: { flex: 1, backgroundColor: colors.primaryDark, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logo: { alignItems: 'center' },
  dibujo: { width: 236, height: 174 },
  nombre: { width: 250, height: 42.5, marginTop: 22 },
  pie: { position: 'absolute', left: spacing.lg, right: spacing.lg },
  texto: { color: colors.textOnPrimary, fontSize: font.sizes.md, fontWeight: font.weights.semibold, textAlign: 'center', marginBottom: 14 },
});
