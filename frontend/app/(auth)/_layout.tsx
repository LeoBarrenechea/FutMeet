import { Redirect, Stack } from 'expo-router';

import { useAuth } from '../../src/auth/AuthContext';

export default function AuthLayout() {
  const { usuario, cargando } = useAuth();

  // Si ya hay sesión, no mostrar login/registro
  if (!cargando && usuario) {
    return <Redirect href="/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
