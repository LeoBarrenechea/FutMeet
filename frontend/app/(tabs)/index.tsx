import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { mensajeError } from '../../src/api/errores';
import { partidosProximos } from '../../src/api/partidos';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/components/Button';
import { Cabecera } from '../../src/components/Cabecera';
import { FilaPartido } from '../../src/components/FilaPartido';
import { PieAccion } from '../../src/components/PieAccion';
import { ProximoPartido, buscarMiProximo } from '../../src/components/ProximoPartido';
import { Screen } from '../../src/components/Screen';
import { colors, font, spacing } from '../../src/theme';

export default function InicioScreen() {
  const { usuario } = useAuth();
  const router = useRouter();
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ['partidos', 'proximos'],
    queryFn: partidosProximos,
  });

  const mio = buscarMiProximo(data ?? []);
  const otros = (data ?? []).filter((p) => p !== mio).slice(0, 3);

  return (
    <Screen>
      <Cabecera
        titulo={`Hola, ${usuario?.de_nombre || usuario?.de_usuario || ''}`}
        subtitulo={mio ? undefined : 'Apúntate a un partido o crea el tuyo'}
      />
      <ScrollView>
        {mio ? <ProximoPartido partido={mio} onPress={() => router.push(`/partido/${mio.id_partido}`)} /> : null}

        <View style={styles.seccion}>
          <Text style={styles.titulo}>Próximos partidos</Text>
          <Pressable onPress={() => router.push('/(tabs)/partidos')} accessibilityRole="button" style={styles.enlace}>
            <Text style={styles.enlaceTexto}>Ver todos</Text>
          </Pressable>
        </View>

        {isLoading ? (
          <ActivityIndicator color={colors.primary} accessibilityLabel="Cargando partidos" />
        ) : !data ? (
          <View style={styles.aviso}>
            <Text style={styles.texto}>{mensajeError(error, 'No se han podido cargar los partidos.')}</Text>
            <Button title="Reintentar" variant="secondary" onPress={() => refetch()} />
          </View>
        ) : otros.length === 0 ? (
          <Text style={[styles.texto, styles.aviso]}>{mio ? 'No hay más partidos por ahora.' : 'Todavía no hay partidos.'}</Text>
        ) : (
          otros.map((p) => <FilaPartido key={p.id_partido} partido={p} conDia onPress={() => router.push(`/partido/${p.id_partido}`)} />)
        )}
      </ScrollView>
      <PieAccion enPestanas>
        <Button title="Crear partido" onPress={() => router.push('/(tabs)/crear')} />
      </PieAccion>
    </Screen>
  );
}

const styles = StyleSheet.create({
  seccion: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: spacing.lg, paddingTop: spacing.md },
  titulo: { color: colors.text, fontSize: 17, fontWeight: font.weights.bold },
  enlace: { minHeight: 44, justifyContent: 'center' },
  enlaceTexto: { color: colors.primary, fontSize: font.sizes.md, fontWeight: font.weights.bold },
  aviso: { paddingHorizontal: spacing.lg, paddingVertical: spacing.sm, gap: spacing.md },
  texto: { color: colors.textMuted, fontSize: font.sizes.md },
});
