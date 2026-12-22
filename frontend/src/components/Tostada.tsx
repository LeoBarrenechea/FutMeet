import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { AccessibilityInfo, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, font, radius } from '../theme';

const TostadaContext = createContext<(texto: string) => void>(() => {});

/** `const avisar = useTostada(); avisar('Cambios guardados');` */
export const useTostada = () => useContext(TostadaContext);

export function TostadaProvider({ children }: { children: React.ReactNode }) {
  const { bottom } = useSafeAreaInsets();
  const [aviso, setAviso] = useState<{ texto: string } | null>(null);

  const avisar = useCallback((texto: string) => {
    setAviso({ texto });
    AccessibilityInfo.announceForAccessibility(texto);
  }, []);

  useEffect(() => {
    if (!aviso) return;
    const reloj = setTimeout(() => setAviso(null), 3200);
    return () => clearTimeout(reloj);
  }, [aviso]);

  return (
    <TostadaContext.Provider value={avisar}>
      {children}
      {aviso ? (
        <View style={[styles.tostada, { bottom: bottom + 152 }]} pointerEvents="none">
          <Text style={styles.texto}>{aviso.texto}</Text>
        </View>
      ) : null}
    </TostadaContext.Provider>
  );
}

const styles = StyleSheet.create({
  tostada: { position: 'absolute', left: 16, right: 16, backgroundColor: colors.text, borderRadius: radius.sm, paddingVertical: 13, paddingHorizontal: 16 },
  texto: { color: colors.textOnPrimary, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
});
