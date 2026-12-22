import { useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { mayuscula, mismoDia, sumarDias } from '../fechas';
import { colors, font, radius, spacing } from '../theme';
import { ErrorCampo } from './Input';
import { SelectorSistema } from './SelectorSistema';

const DIAS_A_LA_VISTA = 7;

interface Props {
  valor: Date | null;
  onCambiar: (dia: Date) => void;
  error?: string;
}

/** Los próximos siete días a un toque y, para los demás, el calendario del móvil. */
export function SelectorDia({ valor, onCambiar, error }: Props) {
  const [calendario, setCalendario] = useState(false);
  const hoy = new Date();
  const dias = Array.from({ length: DIAS_A_LA_VISTA }, (_, i) => sumarDias(hoy, i));
  const otro = valor && !dias.some((d) => mismoDia(d, valor)) ? valor : null;

  return (
    <View>
      <Text style={styles.label}>¿Qué día?</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tira} contentContainerStyle={styles.dias}>
        {dias.map((dia, i) => (
          <Dia
            key={dia.toDateString()}
            dia={dia}
            texto={i === 0 ? 'Hoy' : i === 1 ? 'Mañana' : undefined}
            activo={!!valor && mismoDia(dia, valor)}
            onPress={() => {
              setCalendario(false);
              onCambiar(dia);
            }}
          />
        ))}
        {otro ? <Dia dia={otro} activo onPress={() => setCalendario(true)} /> : null}
        <Pressable
          onPress={() => {
            if (Platform.OS === 'ios' && !valor) onCambiar(sumarDias(hoy, DIAS_A_LA_VISTA)); // la rueda ya enseña un día
            setCalendario(true);
          }}
          accessibilityRole="button"
          style={[styles.dia, styles.otra]}
        >
          <Text style={styles.otraTexto}>Otra fecha</Text>
        </Pressable>
      </ScrollView>
      {calendario ? (
        <SelectorSistema
          modo="date"
          valor={valor ?? sumarDias(hoy, DIAS_A_LA_VISTA)}
          minimo={hoy}
          onCambiar={onCambiar}
          onCerrar={() => setCalendario(false)}
        />
      ) : null}
      <ErrorCampo texto={error} />
    </View>
  );
}

function Dia({ dia, texto, activo, onPress }: { dia: Date; texto?: string; activo: boolean; onPress: () => void }) {
  const semana = texto ?? mayuscula(dia.toLocaleDateString('es-ES', { weekday: 'short' }));
  const color = activo && styles.textoActivo;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="radio"
      accessibilityState={{ checked: activo }}
      accessibilityLabel={dia.toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}
      style={[styles.dia, activo && styles.activo]}
    >
      <Text style={[styles.texto, color]}>{semana}</Text>
      <Text style={[styles.numero, color]}>{dia.getDate()}</Text>
      <Text style={[styles.texto, color]}>{dia.toLocaleDateString('es-ES', { month: 'short' })}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  label: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold, marginBottom: 6 },
  tira: { marginHorizontal: -spacing.lg },
  dias: { gap: 7, paddingHorizontal: spacing.lg },
  dia: {
    minWidth: 58,
    minHeight: 72,
    paddingHorizontal: 5,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    backgroundColor: colors.card,
  },
  activo: { backgroundColor: colors.primary, borderColor: colors.primary },
  texto: { color: colors.text, fontSize: 13 },
  textoActivo: { color: colors.textOnPrimary },
  numero: { color: colors.text, fontFamily: font.titulo, fontSize: 26, lineHeight: 29 },
  otra: { paddingHorizontal: 12 },
  otraTexto: { color: colors.primary, fontSize: font.sizes.sm, fontWeight: font.weights.bold },
});
