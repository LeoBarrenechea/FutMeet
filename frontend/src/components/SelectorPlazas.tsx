import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, font, radius } from '../theme';
import { Campo } from './Campo';
import { ErrorCampo } from './Input';

const MAX_PLAZAS = 999;

interface Props {
  /** null: todavía sin indicar. */
  valor: number | null;
  onCambiar: (plazas: number | null) => void;
  error?: string;
}

/** Cuántos faltan, con el campo que se va llenando para que se vea que el creador ya cuenta. */
export function SelectorPlazas({ valor, onCambiar, error }: Props) {
  const plazas = valor ?? 0;
  return (
    <View>
      <Text style={styles.label}>¿Cuántos jugadores faltan?</Text>
      <View style={styles.fila}>
        <Pressable
          onPress={() => onCambiar(plazas - 1)}
          disabled={plazas <= 1}
          accessibilityRole="button"
          accessibilityLabel="Quitar uno"
          style={({ pressed }) => [styles.boton, plazas <= 1 && styles.inactivo, pressed && styles.pressed]}
        >
          <Text style={styles.signo}>−</Text>
        </Pressable>
        <TextInput
          value={valor === null ? '' : String(valor)}
          onChangeText={(texto) => {
            const cifras = texto.replace(/[^0-9]/g, '');
            onCambiar(cifras ? Number(cifras) : null);
          }}
          accessibilityLabel="¿Cuántos jugadores faltan?"
          placeholder="–"
          placeholderTextColor={colors.placeholder}
          keyboardType="number-pad"
          maxLength={3}
          style={[styles.numero, !!error && styles.conError]}
        />
        <Pressable
          onPress={() => onCambiar(plazas + 1)}
          disabled={plazas >= MAX_PLAZAS}
          accessibilityRole="button"
          accessibilityLabel="Añadir uno"
          style={({ pressed }) => [styles.boton, pressed && styles.pressed]}
        >
          <Text style={styles.signo}>+</Text>
        </Pressable>
      </View>
      <ErrorCampo texto={error} />
      <View style={styles.campo}>
        <Campo yo libres={plazas} />
      </View>
      <Text style={styles.ayuda}>
        {plazas ? `Tú ya estás dentro y ${plazas === 1 ? 'falta 1 jugador' : `faltan ${plazas} jugadores`}. ` : ''}
        <Text style={styles.destacado}>No te cuentes.</Text> Si ya sois 9 por WhatsApp y faltan 5, pon 5. Si empezáis de cero y
        sois 14 en total, pon 13. Puedes sumar suplentes.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold, marginBottom: 6 },
  fila: { flexDirection: 'row', gap: 10 },
  boton: { width: 60, height: 60, borderRadius: radius.md, backgroundColor: colors.cardMuted, alignItems: 'center', justifyContent: 'center' },
  inactivo: { opacity: 0.5 },
  pressed: { opacity: 0.7 },
  signo: { color: colors.primaryDark, fontSize: 32, lineHeight: 38 },
  numero: {
    flex: 1,
    minWidth: 0,
    height: 60,
    paddingVertical: 0,
    textAlign: 'center',
    color: colors.text,
    fontFamily: font.titulo,
    fontSize: 40,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.card,
  },
  conError: { borderColor: colors.danger, borderWidth: 2 },
  campo: { marginTop: 12 },
  ayuda: { color: colors.textMuted, fontSize: 15, lineHeight: 22, marginTop: 10 },
  destacado: { color: colors.text, fontWeight: font.weights.bold },
});
