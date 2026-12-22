import { useFonts } from '@expo-google-fonts/barlow-condensed/useFonts';
import { BarlowCondensed_700Bold } from '@expo-google-fonts/barlow-condensed/700Bold';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { Arranque } from '../src/components/Arranque';
import { TostadaProvider } from '../src/components/Tostada';
import { colors } from '../src/theme';

const queryClient = new QueryClient({
  defaultOptions: { queries: { retry: 1, staleTime: 30_000 } },
});

export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <StatusBar style="light" />
            <TostadaProvider>
              <Pantallas />
            </TostadaProvider>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/** No enseña ninguna pantalla hasta saber si hay sesión. */
function Pantallas() {
  const { cargando, sinConexion, reintentar } = useAuth();
  const [fuentes, errorFuentes] = useFonts({ BarlowCondensed_700Bold });
  const [logoListo, setLogoListo] = useState(false);
  const onListo = useCallback(() => setLogoListo(true), []);

  if (cargando || sinConexion || !logoListo || (!fuentes && !errorFuentes)) {
    return <Arranque sinConexion={sinConexion} onReintentar={reintentar} onListo={onListo} />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="(auth)" />
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="editar-perfil" />
      <Stack.Screen name="partido/[id]" />
    </Stack>
  );
}
