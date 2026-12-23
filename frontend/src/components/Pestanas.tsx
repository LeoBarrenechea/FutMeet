import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, font } from '../theme';

interface Props<T extends string> {
  opciones: { valor: T; texto: string }[];
  valor: T;
  onCambiar: (valor: T) => void;
}

/** Pestañas para el pie de la Cabecera. */
export function Pestanas<T extends string>({ opciones, valor, onCambiar }: Props<T>) {
  return (
    <View style={styles.fila} accessibilityRole="tablist">
      {opciones.map((o) => (
        <Pressable
          key={o.valor}
          onPress={() => onCambiar(o.valor)}
          accessibilityRole="tab"
          accessibilityState={{ selected: o.valor === valor }}
          style={[styles.pestana, o.valor === valor && styles.activa]}
        >
          <Text style={styles.texto}>{o.texto}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  fila: { flexDirection: 'row', gap: 22, marginTop: 6 },
  pestana: { minHeight: 46, justifyContent: 'center', borderBottomWidth: 4, borderBottomColor: 'transparent', paddingTop: 4 },
  activa: { borderBottomColor: colors.accent },
  texto: { color: colors.textOnPrimary, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
});
