import { useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, StyleSheet, Text } from 'react-native';
import { AxiosError } from 'axios';

import { crearPartido } from '../../src/api/partidos';
import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { Screen } from '../../src/components/Screen';
import { colors, font, spacing } from '../../src/theme';

export default function CrearScreen() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [lugar, setLugar] = useState('');
  const [pais, setPais] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    if (!lugar.trim()) {
      setError('Indica el lugar del partido');
      return;
    }
    setLoading(true);
    try {
      await crearPartido({ de_lugar: lugar.trim(), de_pais: pais.trim() || undefined });
      await queryClient.invalidateQueries({ queryKey: ['partidos'] });
      setLugar('');
      setPais('');
      router.push('/(tabs)/partidos');
    } catch (e) {
      const err = e as AxiosError<{ detail?: string }>;
      setError(err.response?.data?.detail ?? 'No se pudo crear el partido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.flex}>
        <Text style={styles.title}>Crear partido</Text>
        <Input label="Lugar" value={lugar} onChangeText={setLugar} placeholder="ej. Cancha Central" />
        <Input label="País (opcional)" value={pais} onChangeText={setPais} placeholder="ej. España" />
        {error ? <Text style={styles.error}>{error}</Text> : null}
        <Button title="Crear partido" onPress={onSubmit} loading={loading} style={{ marginTop: spacing.sm }} />
      </KeyboardAvoidingView>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  title: {
    color: colors.textOnPrimary,
    fontSize: font.sizes.xl,
    fontWeight: font.weights.bold,
    marginBottom: spacing.lg,
  },
  error: { color: colors.danger, backgroundColor: colors.card, padding: spacing.sm, borderRadius: 8, marginBottom: spacing.sm },
});
