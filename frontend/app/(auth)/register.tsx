import { Link } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { AxiosError } from 'axios';

import { Button } from '../../src/components/Button';
import { Input } from '../../src/components/Input';
import { PosicionSelector } from '../../src/components/PosicionSelector';
import { Screen } from '../../src/components/Screen';
import { useAuth } from '../../src/auth/AuthContext';
import { Posicion } from '../../src/api/types';
import { colors, font, spacing } from '../../src/theme';

export default function RegisterScreen() {
  const { registrar } = useAuth();
  const [usuario, setUsuario] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [posicion, setPosicion] = useState<Posicion>('todas');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit() {
    setError(null);
    if (!usuario || !email || !contrasena) {
      setError('Usuario, email y contraseña son obligatorios');
      return;
    }
    if (contrasena.length < 8) {
      setError('La contraseña debe tener al menos 8 caracteres');
      return;
    }
    setLoading(true);
    try {
      await registrar({
        de_usuario: usuario.trim(),
        de_email: email.trim(),
        de_contrasena: contrasena,
        de_nombre: nombre.trim() || undefined,
        de_pos_fav: posicion,
      });
    } catch (e) {
      const err = e as AxiosError<{ detail?: string }>;
      setError(err.response?.data?.detail ?? 'No se pudo crear la cuenta');
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <Text style={styles.title}>Crear cuenta</Text>

          <View style={styles.form}>
            <Input label="Nombre de usuario" value={usuario} onChangeText={setUsuario} autoCapitalize="none" placeholder="ej. lucas10" />
            <Input label="Nombre" value={nombre} onChangeText={setNombre} placeholder="Lucas" />
            <Input label="Correo electrónico" value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" placeholder="tucorreo@ejemplo.com" />
            <Input label="Contraseña" value={contrasena} onChangeText={setContrasena} secureTextEntry placeholder="mínimo 8 caracteres" />

            <PosicionSelector value={posicion} onChange={setPosicion} />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button title="Registrarme" onPress={onSubmit} loading={loading} style={{ marginTop: spacing.sm }} />

            <View style={styles.footer}>
              <Text style={styles.footerText}>¿Ya tienes cuenta? </Text>
              <Link href="/(auth)/login" style={styles.link}>
                Inicia sesión
              </Link>
            </View>
          </View>
        </ScrollView>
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
    marginTop: spacing.lg,
    marginBottom: spacing.lg,
    textAlign: 'center',
  },
  form: { backgroundColor: colors.card, borderRadius: 20, padding: spacing.lg, marginBottom: spacing.xl },
  error: { color: colors.danger, marginBottom: spacing.sm },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: spacing.lg },
  footerText: { color: colors.textMuted },
  link: { color: colors.primary, fontWeight: font.weights.semibold },
});
