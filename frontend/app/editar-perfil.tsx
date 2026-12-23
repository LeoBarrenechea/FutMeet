import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet } from 'react-native';

import { mensajeError } from '../src/api/errores';
import { updateMe } from '../src/api/usuarios';
import { Posicion } from '../src/api/types';
import { useAuth } from '../src/auth/AuthContext';
import { AvisoError } from '../src/components/AvisoError';
import { Button } from '../src/components/Button';
import { Cabecera } from '../src/components/Cabecera';
import { Input } from '../src/components/Input';
import { PieAccion } from '../src/components/PieAccion';
import { Screen } from '../src/components/Screen';
import { SelectorPosicion } from '../src/components/SelectorPosicion';
import { useTostada } from '../src/components/Tostada';
import { spacing } from '../src/theme';

export default function EditarPerfilScreen() {
  const router = useRouter();
  const avisar = useTostada();
  const { usuario, setUsuario } = useAuth();

  const [nombre, setNombre] = useState(usuario?.de_nombre ?? '');
  const [apellido, setApellido] = useState(usuario?.de_apellido ?? '');
  const [pais, setPais] = useState(usuario?.de_pais ?? '');
  const [posicion, setPosicion] = useState<Posicion>(usuario?.de_pos_fav ?? 'todas');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      const guardado = await updateMe({
        de_nombre: nombre.trim() || null,
        de_apellido: apellido.trim() || null,
        de_pais: pais.trim() || null,
        de_pos_fav: posicion,
      });
      setUsuario(guardado);
      avisar('Cambios guardados');
      router.back();
    } catch (e) {
      setError(mensajeError(e, 'No se pudieron guardar los cambios'));
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Cabecera titulo="Editar perfil" volver={{ texto: 'Perfil', onPress: () => router.back() }} />
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <AvisoError texto={error} />
        <Input label="Nombre (opcional)" value={nombre} onChangeText={setNombre} placeholder="ej. Lucas" maxLength={50} />
        <Input label="Apellido (opcional)" value={apellido} onChangeText={setApellido} placeholder="ej. Gutiérrez" maxLength={50} />
        <Input label="País (opcional)" value={pais} onChangeText={setPais} placeholder="ej. España" maxLength={50} />
        <SelectorPosicion valor={posicion} onCambiar={setPosicion} />
      </ScrollView>
      <PieAccion>
        <Button title="Guardar cambios" onPress={onSubmit} loading={loading} />
      </PieAccion>
    </Screen>
  );
}

const styles = StyleSheet.create({ form: { padding: spacing.lg, gap: spacing.lg } });
