import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, FlatList, StyleSheet, Text, View } from 'react-native';

import { listarPartidos } from '../../src/api/partidos';
import { PartidoItem } from '../../src/components/PartidoItem';
import { Screen } from '../../src/components/Screen';
import { colors, font, spacing } from '../../src/theme';

export default function PartidosScreen() {
  const router = useRouter();
  const { data, isLoading, isError, refetch, isRefetching } = useQuery({
    queryKey: ['partidos'],
    queryFn: listarPartidos,
  });

  return (
    <Screen>
      <Text style={styles.title}>Últimos partidos</Text>

      {isLoading ? (
        <ActivityIndicator color={colors.textOnPrimary} style={{ marginTop: spacing.xl }} />
      ) : isError ? (
        <Text style={styles.msg}>No se pudieron cargar los partidos.</Text>
      ) : (
        <FlatList
          data={data}
          keyExtractor={(p) => String(p.id_partido)}
          renderItem={({ item }) => (
            <PartidoItem
              partido={item}
              onPress={() => router.push(`/partido/${item.id_partido}`)}
            />
          )}
          onRefresh={refetch}
          refreshing={isRefetching}
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Text style={styles.msg}>Aún no hay partidos. ¡Crea el primero!</Text>
            </View>
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textOnPrimary,
    fontSize: font.sizes.xl,
    fontWeight: font.weights.bold,
    marginBottom: spacing.lg,
  },
  msg: { color: colors.textOnPrimary, textAlign: 'center' },
  empty: { marginTop: spacing.xxl },
});
