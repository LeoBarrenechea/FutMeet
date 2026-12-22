import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { mensajeError } from '../../src/api/errores';
import { crearPartido } from '../../src/api/partidos';
import { AvisoError } from '../../src/components/AvisoError';
import { Button } from '../../src/components/Button';
import { Cabecera } from '../../src/components/Cabecera';
import { Input } from '../../src/components/Input';
import { PieAccion } from '../../src/components/PieAccion';
import { Screen } from '../../src/components/Screen';
import { SelectorDia } from '../../src/components/SelectorDia';
import { SelectorHora } from '../../src/components/SelectorHora';
import { SelectorPlazas } from '../../src/components/SelectorPlazas';
import { useTostada } from '../../src/components/Tostada';
import { unirDiaYHora } from '../../src/fechas';
import { spacing } from '../../src/theme';

interface Datos {
  lugar: string;
  dia: Date | null;
  hora: Date | null;
  plazas: number | null;
}
type Errores = Partial<Record<keyof Datos | 'general', string>>;

const VACIO: Datos = { lugar: '', dia: null, hora: null, plazas: null };

function validar({ lugar, dia, hora, plazas }: Datos): Errores {
  const errores: Errores = {};
  if (!lugar.trim()) errores.lugar = 'Escribe el lugar';
  if (!dia) errores.dia = 'Elige un día';
  if (!hora) errores.hora = 'Elige una hora';
  else if (dia && unirDiaYHora(dia, hora) <= new Date()) errores.hora = 'Esa hora ya ha pasado';
  if (!plazas) errores.plazas = 'Indica cuántos faltan, 1 o más';
  return errores;
}

export default function CrearScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const avisar = useTostada();
  const [datos, setDatos] = useState<Datos>(VACIO);
  const [errores, setErrores] = useState<Errores>({});
  const [loading, setLoading] = useState(false);

  /** Guarda un campo y quita su error. */
  function cambiar<C extends keyof Datos>(campo: C, valor: Datos[C]) {
    setDatos((previos) => ({ ...previos, [campo]: valor }));
    setErrores((previos) => ({ ...previos, [campo]: undefined, general: undefined }));
  }

  async function onSubmit() {
    const encontrados = validar(datos);
    setErrores(encontrados);
    const { lugar, dia, hora, plazas } = datos;
    if (Object.keys(encontrados).length || !dia || !hora || !plazas) return;

    setLoading(true);
    try {
      await crearPartido({
        de_lugar: lugar.trim(),
        fe_partido: unirDiaYHora(dia, hora).toISOString(),
        nm_plazas_libres: plazas,
      });
      await queryClient.invalidateQueries({ queryKey: ['partidos'] });
      setDatos(VACIO);
      avisar('Partido creado. Ya estás apuntado.');
      router.push('/(tabs)/partidos');
    } catch (e) {
      setErrores({ general: mensajeError(e, 'No se pudo crear el partido') });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Cabecera titulo="Crear partido" />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <Input
          label="¿Dónde?"
          value={datos.lugar}
          onChangeText={(texto) => cambiar('lugar', texto)}
          placeholder="Campo o dirección"
          error={errores.lugar}
          maxLength={250}
        />
        <SelectorDia valor={datos.dia} onCambiar={(dia) => cambiar('dia', dia)} error={errores.dia} />
        <SelectorHora valor={datos.hora} onCambiar={(hora) => cambiar('hora', hora)} error={errores.hora} />
        <SelectorPlazas valor={datos.plazas} onCambiar={(plazas) => cambiar('plazas', plazas)} error={errores.plazas} />
        <AvisoError texto={errores.general} />
      </ScrollView>
      <PieAccion enPestanas>
        <Button title="Crear partido" onPress={onSubmit} loading={loading} />
      </PieAccion>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { padding: spacing.lg, gap: spacing.lg } });
