import { Ionicons } from '@expo/vector-icons';
import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AxiosError } from 'axios';

import { updateMe } from '../src/api/usuarios';
import { Posicion } from '../src/api/types';
import { useAuth } from '../src/auth/AuthContext';
import { Button } from '../src/components/Button';
import { Input } from '../src/components/Input';
import { PosicionSelector } from '../src/components/PosicionSelector';
import { Screen } from '../src/components/Screen';
import { colors, font, spacing } from '../src/theme';

export default function EditarPerfilScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { usuario, refrescarUsuario } = useAuth();

  const [nombre, setNombre] = useState(usuario?.de_nombre ?? '');
  const [apellido, setApellido] = useState(usuario?.de_apellido ?? '');
  const [pais, setPais] = useState(usuario?.de_pais ?? '');
  const [posicion, setPosicion] = useState<Posicion>(
    (usuario?.de_pos_fav as Posicion) ?? 'todas',
  );
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    setLoading(true);
    try {
      await updateMe({
        de_nombre: nombre.trim() || null,
        de_apellido: apellido.trim() || null,
        de_pais: pais.trim() || null,
        de_pos_fav: posicion,
      });
      await refrescarUsuario();
      await queryClient.invalidateQueries({ queryKey: ['usuario'] });
      router.back();
    } catch (e) {
      const err = e as AxiosError<{ detail?: string }>;
      setError(err.response?.data?.detail ?? 'No se pudieron guardar los cambios');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={26} color={colors.textOnPrimary} />
        </Pressable>
        <Text style={styles.title}>Editar perfil</Text>
        <View style={{ width: 26 }} />
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <View style={styles.form}>
            <Input label="Nombre" value={nombre} onChangeText={setNombre} placeholder="Lucas" />
            <Input label="Apellido" value={apellido} onChangeText={setApellido} placeholder="Gutiérrez" />
            <Input label="País" value={pais} onChangeText={setPais} placeholder="ej. España" />
            <PosicionSelector value={posicion} onChange={setPosicion} />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button title="Guardar cambios" onPress={onSubmit} loading={loading} style={{ marginTop: spacing.sm }} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.lg,
  },
  title: { color: colors.textOnPrimary, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  form: { backgroundColor: colors.card, borderRadius: 20, padding: spacing.lg },
  error: { color: colors.danger, marginBottom: spacing.sm },
});
