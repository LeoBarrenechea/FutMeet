import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { ActivityIndicator, SectionList, StyleSheet, Text } from 'react-native';

import { mensajeError } from '../../src/api/errores';
import { partidosJugados, partidosProximos } from '../../src/api/partidos';
import { Partido } from '../../src/api/types';
import { Button } from '../../src/components/Button';
import { Cabecera } from '../../src/components/Cabecera';
import { EstadoVacio } from '../../src/components/EstadoVacio';
import { FilaPartido } from '../../src/components/FilaPartido';
import { Pestanas } from '../../src/components/Pestanas';
import { ProximoPartido, buscarMiProximo } from '../../src/components/ProximoPartido';
import { Screen } from '../../src/components/Screen';
import { nombrarDia } from '../../src/fechas';
import { colors, font, spacing } from '../../src/theme';

type Lista = 'proximos' | 'jugados';

function agruparPorDia(partidos: Partido[]): { title: string; data: Partido[] }[] {
  const dias: { title: string; data: Partido[] }[] = [];
  for (const partido of partidos) {
    const title = nombrarDia(new Date(partido.fe_partido));
    const ultimo = dias[dias.length - 1];
    if (ultimo?.title === title) ultimo.data.push(partido);
    else dias.push({ title, data: [partido] });
  }
  return dias;
}

export default function PartidosScreen() {
  const router = useRouter();
  const [lista, setLista] = useState<Lista>('proximos');
  const jugados = lista === 'jugados';
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ['partidos', lista],
    queryFn: jugados ? partidosJugados : partidosProximos,
  });

  const mio = useMemo(() => (jugados ? undefined : buscarMiProximo(data ?? [])), [data, jugados]);
  const secciones = useMemo(() => {
    const resto = (data ?? []).filter((p) => p !== mio);
    if (jugados) return resto.length ? [{ title: '', data: resto }] : [];
    return agruparPorDia(resto);
  }, [data, mio, jugados]);

  const abrir = (partido: Partido) => router.push(`/partido/${partido.id_partido}`);

  return (
    <Screen>
      <Cabecera titulo="Partidos">
        <Pestanas
          opciones={[
            { valor: 'proximos', texto: 'Próximos' },
            { valor: 'jugados', texto: 'Mis partidos jugados' },
          ]}
          valor={lista}
          onCambiar={setLista}
        />
      </Cabecera>

      {isLoading ? (
        <ActivityIndicator size="large" color={colors.primary} style={styles.cargando} accessibilityLabel="Cargando partidos" />
      ) : !data ? (
        <EstadoVacio titulo="No se han podido cargar" texto={mensajeError(error, 'Vuelve a intentarlo en un momento.')}>
          <Button title="Reintentar" variant="secondary" onPress={() => refetch()} />
        </EstadoVacio>
      ) : (
        <SectionList
          key={lista}
          sections={secciones}
          keyExtractor={(p) => String(p.id_partido)}
          stickySectionHeadersEnabled={false}
          onRefresh={refetch}
          refreshing={isRefetching}
          ListHeaderComponent={mio ? <ProximoPartido partido={mio} onPress={() => abrir(mio)} /> : null}
          renderSectionHeader={({ section }) => (section.title ? <Text style={styles.dia}>{section.title}</Text> : null)}
          renderItem={({ item }) => <FilaPartido partido={item} jugado={jugados} onPress={() => abrir(item)} />}
          ListEmptyComponent={
            mio ? null : jugados ? (
              <EstadoVacio titulo="Aún no has jugado ninguno" texto="Aquí verás los partidos en los que estuviste apuntado." />
            ) : (
              <EstadoVacio titulo="Todavía no hay partidos" texto="Crea el primero y tus amigos podrán apuntarse.">
                <Button title="Crear partido" onPress={() => router.push('/(tabs)/crear')} />
              </EstadoVacio>
            )
          }
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  cargando: { marginTop: spacing.xxl },
  dia: { color: colors.text, fontSize: 17, fontWeight: font.weights.bold, paddingHorizontal: spacing.lg, paddingTop: spacing.lg, paddingBottom: 4 },
});
