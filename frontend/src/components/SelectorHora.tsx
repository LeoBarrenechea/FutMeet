import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatearHora } from '../fechas';
import { colors, font, radius } from '../theme';
import { ErrorCampo } from './Input';
import { SelectorSistema } from './SelectorSistema';

const HORA_INICIAL = new Date(2000, 0, 1, 20, 0);

interface Props {
  valor: Date | null;
  onCambiar: (hora: Date) => void;
  error?: string;
}

export function SelectorHora({ valor, onCambiar, error }: Props) {
  const [abierto, setAbierto] = useState(false);

  function abrir() {
    // La rueda del iPhone ya enseña una hora: cuenta como elegida aunque no se mueva
    if (Platform.OS === 'ios' && !valor) onCambiar(HORA_INICIAL);
    setAbierto(true);
  }

  return (
    <View>
      <Text style={styles.label}>¿A qué hora?</Text>
      <Pressable
        onPress={abrir}
        accessibilityRole="button"
        accessibilityLabel={`¿A qué hora? ${valor ? formatearHora(valor) : 'Sin elegir'}`}
        style={[styles.campo, !!error && styles.conError]}
      >
        <Text style={valor ? styles.hora : styles.vacio}>{valor ? formatearHora(valor) : 'Elige la hora'}</Text>
      </Pressable>
      {abierto ? (
        <SelectorSistema modo="time" valor={valor ?? HORA_INICIAL} onCambiar={onCambiar} onCerrar={() => setAbierto(false)} />
      ) : null}
      <ErrorCampo texto={error} />
    </View>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold, marginBottom: 6 },
  campo: {
    minHeight: 52,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.card,
  },
  conError: { borderColor: colors.danger, borderWidth: 2 },
  hora: { color: colors.text, fontFamily: font.titulo, fontSize: 26 },
  vacio: { color: colors.placeholder, fontSize: font.sizes.md },
});
