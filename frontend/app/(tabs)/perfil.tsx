import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/components/Button';
import { Card } from '../../src/components/Card';
import { Screen } from '../../src/components/Screen';
import { colors, font, spacing } from '../../src/theme';

const POS_LABEL: Record<string, string> = {
  delantero: 'Delantero',
  medioCampo: 'Medio campo',
  defensa: 'Defensa',
  portero: 'Portero',
  todas: 'Todas',
};

export default function PerfilScreen() {
  const { usuario, logout } = useAuth();
  const router = useRouter();

  const nombreCompleto =
    [usuario?.de_nombre, usuario?.de_apellido].filter(Boolean).join(' ') ||
    usuario?.de_usuario ||
    '';

  return (
    <Screen>
      <Text style={styles.title}>Perfil</Text>

      <View style={styles.avatarWrap}>
        <View style={styles.avatar}>
          <Ionicons name="person" size={48} color={colors.primary} />
        </View>
        <Text style={styles.nombre}>{nombreCompleto}</Text>
        <Text style={styles.usuario}>@{usuario?.de_usuario}</Text>
      </View>

      <Card style={styles.card}>
        <Fila icon="mail-outline" valor={usuario?.de_email ?? '—'} />
        <Fila icon="football-outline" valor={POS_LABEL[usuario?.de_pos_fav ?? 'todas'] ?? 'Todas'} />
        <Fila icon="flag-outline" valor={usuario?.de_pais || 'Sin país'} />
      </Card>

      <Button
        title="Editar perfil"
        onPress={() => router.push('/editar-perfil')}
        style={{ marginTop: spacing.xl }}
      />
      <Button
        title="Cerrar sesión"
        variant="secondary"
        onPress={logout}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}

function Fila({ icon, valor }: { icon: keyof typeof Ionicons.glyphMap; valor: string }) {
  return (
    <View style={styles.fila}>
      <Ionicons name={icon} size={20} color={colors.primary} />
      <Text style={styles.filaValor}>{valor}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.textOnPrimary,
    fontSize: font.sizes.xl,
    fontWeight: font.weights.bold,
    textAlign: 'center',
    marginBottom: spacing.lg,
  },
  avatarWrap: { alignItems: 'center', marginBottom: spacing.lg },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.cardMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  nombre: { color: colors.textOnPrimary, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  usuario: { color: colors.textOnPrimary, opacity: 0.85, marginTop: 2 },
  card: { gap: spacing.md },
  fila: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  filaValor: { color: colors.text, fontSize: font.sizes.md },
});
