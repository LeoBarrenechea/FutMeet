import { Ionicons } from '@expo/vector-icons';
import { Redirect, Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useAuth } from '../../src/auth/AuthContext';
import { Balon } from '../../src/components/Balon';
import { colors } from '../../src/theme';

export default function TabsLayout() {
  const { usuario } = useAuth();
  const { bottom } = useSafeAreaInsets();

  // Protección: sin sesión → acceso
  if (!usuario) {
    return <Redirect href="/(auth)/acceso" />;
  }

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarHideOnKeyboard: true,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarLabelStyle: { fontSize: 12, fontWeight: '600' },
        // Suma el margen del sistema para no quedar bajo sus botones
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: 68 + bottom, paddingBottom: 8 + bottom, paddingTop: 6 },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Inicio', tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color} size={size} /> }}
      />
      <Tabs.Screen name="partidos" options={{ title: 'Partidos', tabBarIcon: ({ color, size }) => <Balon color={color} size={size} /> }} />
      <Tabs.Screen
        name="crear"
        options={{ title: 'Crear', tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" color={color} size={size} /> }}
      />
      <Tabs.Screen
        name="perfil"
        options={{ title: 'Perfil', tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color} size={size} /> }}
      />
    </Tabs>
  );
}
