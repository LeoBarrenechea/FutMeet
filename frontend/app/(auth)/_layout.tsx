import { Redirect, Stack } from 'expo-router';

import { useAuth } from '../../src/auth/AuthContext';

export default function AuthLayout() {
  const { usuario } = useAuth();

  // Si ya hay sesión, no mostrar el acceso
  if (usuario) {
    return <Redirect href="/(tabs)" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}
