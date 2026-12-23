import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Posicion } from '../../src/api/types';
import { useAuth } from '../../src/auth/AuthContext';
import { Button } from '../../src/components/Button';
import { Cabecera } from '../../src/components/Cabecera';
import { Camiseta } from '../../src/components/Camiseta';
import { Hoja } from '../../src/components/Hoja';
import { LineasCampo } from '../../src/components/LineasCampo';
import { Screen } from '../../src/components/Screen';
import { CampoPosicion } from '../../src/components/SelectorPosicion';
import { iniciales, nombreCompleto } from '../../src/nombres';
import { colors, font, spacing } from '../../src/theme';

const JUEGAS: Record<Posicion, string> = {
  portero: 'Juegas de portero',
  defensa: 'Juegas de defensa',
  medioCampo: 'Juegas de medio campo',
  delantero: 'Juegas de delantero',
  todas: 'Juegas en cualquier posición',
};

export default function PerfilScreen() {
  const { usuario, logout } = useAuth();
  const router = useRouter();
  const [preguntar, setPreguntar] = useState(false);

  if (!usuario) return null; // al cerrar sesión, mientras cambia de pantalla

  const nombre = nombreCompleto(usuario);
  return (
    <Screen>
      <Cabecera titulo="Perfil" />
      <ScrollView>
        <View style={styles.ficha}>
          <LineasCampo opacidad={0.13} />
          <Camiseta tipo="yo" iniciales={iniciales(nombre)} ancho={116} />
          <View style={styles.quien}>
            <Text style={styles.nombre}>{nombre}</Text>
            <Text style={styles.usuario}>@{usuario.de_usuario}</Text>
          </View>
        </View>

        {!usuario.de_nombre ? (
          <View style={[styles.seccion, styles.consejo]}>
            <Ionicons name="person-outline" size={24} color={colors.primary} />
            <Text style={styles.consejoTexto}>Añade tu nombre para que te reconozcan en los partidos.</Text>
          </View>
        ) : null}

        <View style={styles.seccion}>
          <Text style={styles.titulo}>{JUEGAS[usuario.de_pos_fav]}</Text>
          <CampoPosicion valor={usuario.de_pos_fav} />
        </View>

        <View style={styles.seccion}>
          <View style={styles.dato}>
            <Text style={styles.etiqueta}>Correo</Text>
            <View style={styles.valorCaja}>
              <Text style={styles.valor}>{usuario.de_email}</Text>
              <Text style={styles.nota}>Solo lo ves tú</Text>
            </View>
          </View>
          <View style={styles.dato}>
            <Text style={styles.etiqueta}>País</Text>
            <View style={styles.valorCaja}>
              <Text style={[styles.valor, !usuario.de_pais && styles.sinValor]}>{usuario.de_pais || 'Sin indicar'}</Text>
            </View>
          </View>
        </View>

        <View style={styles.botones}>
          <Button title="Editar perfil" variant="secondary" onPress={() => router.push('/editar-perfil')} style={styles.boton} />
          <Button title="Cerrar sesión" variant="danger" onPress={() => setPreguntar(true)} style={styles.boton} />
        </View>
      </ScrollView>

      <Hoja
        visible={preguntar}
        titulo="¿Cerrar sesión?"
        texto="Para volver a entrar necesitarás tu correo y tu contraseña."
        onCerrar={() => setPreguntar(false)}
      >
        <Button title="Cerrar sesión" variant="dangerSolid" onPress={logout} />
        <Button title="Seguir dentro" variant="secondary" onPress={() => setPreguntar(false)} />
      </Hoja>
    </Screen>
  );
}

const styles = StyleSheet.create({
  ficha: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.primaryDark,
    overflow: 'hidden',
    paddingHorizontal: spacing.lg,
    paddingVertical: 22,
  },
  quien: { flex: 1 },
  nombre: { color: colors.textOnPrimary, fontFamily: font.titulo, fontSize: font.sizes.xxl, lineHeight: 36 },
  usuario: { color: colors.textOnPrimary, fontSize: font.sizes.md, marginTop: 4 },
  seccion: { paddingHorizontal: spacing.lg, paddingVertical: 18, borderBottomWidth: 1, borderBottomColor: colors.border },
  consejo: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  consejoTexto: { flex: 1, color: colors.text, fontSize: font.sizes.md, lineHeight: 22 },
  titulo: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.bold, marginBottom: 10 },
  dato: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md, paddingVertical: spacing.sm },
  etiqueta: { color: colors.textMuted, fontSize: font.sizes.md },
  valorCaja: { flex: 1, alignItems: 'flex-end' },
  valor: { color: colors.text, fontSize: font.sizes.md, fontWeight: font.weights.semibold, textAlign: 'right' },
  sinValor: { color: colors.textMuted, fontWeight: font.weights.regular },
  nota: { color: colors.textMuted, fontSize: font.sizes.sm },
  botones: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, padding: spacing.lg },
  boton: { flexGrow: 1, flexBasis: 140 },
});
