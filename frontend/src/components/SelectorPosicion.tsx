import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Posicion } from '../api/types';
import { colors, font, radius } from '../theme';
import { Camiseta } from './Camiseta';
import { LineasCampo } from './LineasCampo';

const POSICIONES: { valor: Posicion; texto: string }[] = [
  { valor: 'portero', texto: 'Portero' },
  { valor: 'defensa', texto: 'Defensa' },
  { valor: 'medioCampo', texto: 'Medio' },
  { valor: 'delantero', texto: 'Delantero' },
];

/** Posición favorita sobre el campo. Sin `onCambiar` solo la muestra. */
export function CampoPosicion({ valor, onCambiar }: { valor: Posicion; onCambiar?: (p: Posicion) => void }) {
  return (
    <View style={styles.campo}>
      <LineasCampo tipo="horizontal" opacidad={0.24} />
      {POSICIONES.map((p) => {
        const activa = valor === p.valor || valor === 'todas';
        return (
          <Pressable
            key={p.valor}
            disabled={!onCambiar}
            onPress={() => onCambiar?.(p.valor)}
            accessibilityRole={onCambiar ? 'radio' : 'text'}
            accessibilityState={onCambiar ? { checked: valor === p.valor } : undefined}
            accessibilityLabel={p.texto}
            style={styles.puesto}
          >
            <Camiseta tipo={activa ? 'yo' : 'libre'} />
            <Text style={[styles.texto, activa && styles.textoActivo]}>{p.texto}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function SelectorPosicion({ valor, onCambiar }: { valor: Posicion; onCambiar: (p: Posicion) => void }) {
  const todas = valor === 'todas';
  return (
    <View accessibilityRole="radiogroup" accessibilityLabel="¿Dónde te gusta jugar?">
      <Text style={styles.label}>¿Dónde te gusta jugar?</Text>
      <CampoPosicion valor={valor} onCambiar={onCambiar} />
      <Pressable
        onPress={() => onCambiar('todas')}
        accessibilityRole="radio"
        accessibilityState={{ checked: todas }}
        style={[styles.todas, todas && styles.todasActiva]}
      >
        {todas ? <Ionicons name="checkmark" size={20} color={colors.textOnPrimary} /> : null}
        <Text style={[styles.todasTexto, todas && styles.todasTextoActivo]}>Juego en cualquier posición</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold, marginBottom: 6 },
  campo: { flexDirection: 'row', backgroundColor: colors.primary, borderRadius: radius.md, overflow: 'hidden' },
  puesto: { flex: 1, minHeight: 116, alignItems: 'center', justifyContent: 'center', gap: 4 },
  texto: { color: colors.textOnPrimary, fontSize: font.sizes.sm },
  textoActivo: { fontWeight: font.weights.bold },
  todas: {
    minHeight: 48,
    marginTop: 8,
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.card,
  },
  todasActiva: { backgroundColor: colors.primary, borderColor: colors.primary },
  todasTexto: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.semibold },
  todasTextoActivo: { color: colors.textOnPrimary },
});
