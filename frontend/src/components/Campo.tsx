import { StyleSheet, Text, View } from 'react-native';

import { iniciales } from '../nombres';
import { colors, font, radius, spacing } from '../theme';
import { Camiseta } from './Camiseta';
import { LineasCampo } from './LineasCampo';

const MAX_LIBRES = 14;

interface Props {
  /** Si el usuario está dentro. */
  yo: boolean;
  /** Los demás apuntados. */
  jugadores?: string[];
  libres: number;
}

/** Apuntados y plazas por cubrir, como camisetas sobre el campo. */
export function Campo({ yo, jugadores = [], libres }: Props) {
  const visibles = Math.min(libres, MAX_LIBRES);
  const pequenas = jugadores.length + visibles + (yo ? 1 : 0) > 12;
  const ancho = pequenas ? 38 : 62;
  const hueco = pequenas ? styles.pequena : styles.grande;

  return (
    <View style={styles.campo}>
      <LineasCampo />
      <View style={[styles.camisetas, pequenas && styles.juntas]}>
        {yo ? (
          <View style={hueco}>
            <Camiseta tipo="yo" iniciales="TÚ" ancho={ancho} />
            <Text style={styles.nombre}>Tú</Text>
          </View>
        ) : null}
        {jugadores.map((nombre, i) => (
          <View key={`${nombre}-${i}`} style={hueco}>
            <Camiseta tipo="otro" iniciales={iniciales(nombre)} ancho={ancho} />
            <Text style={styles.nombre} numberOfLines={1}>
              {nombre.split(' ')[0]}
            </Text>
          </View>
        ))}
        {Array.from({ length: visibles }, (_, i) => (
          <View key={i} style={hueco}>
            <Camiseta tipo="libre" ancho={ancho} />
            <Text style={styles.nombre}>Libre</Text>
          </View>
        ))}
        {libres > MAX_LIBRES ? <Text style={styles.mas}>+{libres - MAX_LIBRES}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  campo: { backgroundColor: colors.primary, borderRadius: radius.md, overflow: 'hidden', paddingVertical: spacing.md, paddingHorizontal: spacing.sm },
  camisetas: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
  juntas: { columnGap: 2, rowGap: 6 },
  grande: { width: 70, alignItems: 'center' },
  pequena: { width: 48, alignItems: 'center' },
  nombre: { color: colors.textOnPrimary, fontSize: font.sizes.xs, marginTop: 2 },
  mas: { color: colors.textOnPrimary, fontFamily: font.titulo, fontSize: 24, alignSelf: 'center', paddingHorizontal: spacing.sm },
});
