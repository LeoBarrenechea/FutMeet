import { Redirect } from 'expo-router';

import { useAuth } from '../src/auth/AuthContext';

/** Ruta de entrada: decide a dónde ir según haya sesión o no. */
export default function Index() {
  const { usuario } = useAuth();
  return <Redirect href={usuario ? '/(tabs)' : '/(auth)/acceso'} />;
}
