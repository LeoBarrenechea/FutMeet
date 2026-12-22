import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';

import { listarPartidos } from '../../src/api/partidos';
import { useAuth } from '../../src/auth/AuthContext';
import { PartidoItem } from '../../src/components/PartidoItem';
import { Screen } from '../../src/components/Screen';
import { colors, font, spacing } from '../../src/theme';

export default function InicioScreen() {
  const { usuario } = useAuth();
  const router = useRouter();
  const { data, isLoading } = useQuery({
    queryKey: ['partidos'],
    queryFn: listarPartidos,
  });

  const nombre = usuario?.de_nombre || usuario?.de_usuario || 'jugador';
  const ultimos = (data ?? []).slice(0, 3);

  return (
    <Screen>
      <Text style={styles.hola}>¡Hola, {nombre}! 👋</Text>
      <Text style={styles.sub}>Listo para el próximo partido</Text>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Últimos partidos</Text>
        <Pressable onPress={() => router.push('/(tabs)/partidos')}>
          <Text style={styles.link}>Ver todos</Text>
        </Pressable>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.textOnPrimary} style={{ marginTop: spacing.lg }} />
      ) : ultimos.length === 0 ? (
        <Text style={styles.msg}>Aún no hay partidos.</Text>
      ) : (
        ultimos.map((p) => (
          <PartidoItem
            key={p.id_partido}
            partido={p}
            onPress={() => router.push(`/partido/${p.id_partido}`)}
          />
        ))
      )}

      <Pressable style={styles.cta} onPress={() => router.push('/(tabs)/crear')}>
        <Text style={styles.ctaText}>+ Crear partido</Text>
      </Pressable>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hola: { color: colors.textOnPrimary, fontSize: font.sizes.xl, fontWeight: font.weights.bold },
  sub: { color: colors.textOnPrimary, opacity: 0.9, marginTop: spacing.xs, marginBottom: spacing.lg },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  sectionTitle: { color: colors.textOnPrimary, fontSize: font.sizes.lg, fontWeight: font.weights.semibold },
  link: { color: colors.textOnPrimary, opacity: 0.9, fontWeight: font.weights.medium },
  msg: { color: colors.textOnPrimary, opacity: 0.9 },
  cta: {
    marginTop: 'auto',
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ctaText: { color: colors.textOnPrimary, fontWeight: font.weights.semibold, fontSize: font.sizes.md },
});
