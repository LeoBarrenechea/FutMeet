import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { Comentario } from '../../src/api/types';
import { useAuth } from '../../src/auth/AuthContext';
import { Cabecera } from '../../src/components/Cabecera';
import { PieAccion } from '../../src/components/PieAccion';
import { Screen } from '../../src/components/Screen';
import { useChat } from '../../src/hooks/useChat';
import { colors, font, radius, spacing } from '../../src/theme';

export default function SalaScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const idPartido = Number(id);
  const router = useRouter();
  const { usuario } = useAuth();
  const { mensajes, conectado, cargandoHistorial, enviar } = useChat(idPartido);
  const [texto, setTexto] = useState('');
  const listRef = useRef<FlatList<Comentario>>(null);

  function onEnviar() {
    if (enviar(texto)) {
      setTexto('');
    }
  }

  return (
    <Screen>
      <Cabecera
        titulo="Sala del partido"
        subtitulo={conectado ? 'En línea' : 'Conectando…'}
        volver={{ texto: 'Volver', onPress: () => router.back() }}
      />
      {cargandoHistorial ? (
        <ActivityIndicator color={colors.primary} style={styles.cargando} accessibilityLabel="Cargando mensajes" />
      ) : (
        <FlatList
          ref={listRef}
          style={styles.flex}
          data={mensajes}
          keyExtractor={(m) => String(m.id_comentario)}
          renderItem={({ item }) => <Burbuja mensaje={item} propio={item.id_usuario === usuario?.id_usuario} />}
          contentContainerStyle={styles.lista}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          ListEmptyComponent={<Text style={styles.vacio}>Todavía no hay mensajes. Escribe el primero.</Text>}
        />
      )}
      <PieAccion>
        <View style={styles.barra}>
          <TextInput
            style={styles.input}
            value={texto}
            onChangeText={setTexto}
            placeholder="Escribe un mensaje"
            accessibilityLabel="Mensaje"
            placeholderTextColor={colors.placeholder}
            multiline
            maxLength={300}
          />
          <Pressable
            style={[styles.enviar, !texto.trim() && styles.inactivo]}
            onPress={onEnviar}
            disabled={!texto.trim()}
            accessibilityRole="button"
            accessibilityLabel="Enviar"
          >
            <Ionicons name="send" size={20} color={colors.text} />
          </Pressable>
        </View>
      </PieAccion>
    </Screen>
  );
}

function Burbuja({ mensaje, propio }: { mensaje: Comentario; propio: boolean }) {
  return (
    <View style={[styles.burbujaWrap, propio ? styles.derecha : styles.izquierda]}>
      {!propio ? <Text style={styles.autor}>{mensaje.de_nombre || mensaje.de_usuario}</Text> : null}
      <View style={[styles.burbuja, propio ? styles.burbujaPropia : styles.burbujaOtro]}>
        <Text style={[styles.texto, propio && styles.textoPropio]}>{mensaje.de_comentario}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  cargando: { flex: 1 },
  lista: { padding: spacing.lg, gap: spacing.sm },
  vacio: { color: colors.textMuted, fontSize: font.sizes.md, textAlign: 'center', marginTop: spacing.xl },
  burbujaWrap: { maxWidth: '80%' },
  izquierda: { alignSelf: 'flex-start' },
  derecha: { alignSelf: 'flex-end' },
  autor: { color: colors.textMuted, fontSize: font.sizes.sm, fontWeight: font.weights.semibold, marginBottom: 2, marginLeft: spacing.xs },
  burbuja: { paddingHorizontal: 14, paddingVertical: spacing.sm, borderRadius: radius.lg },
  burbujaOtro: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderBottomLeftRadius: 4 },
  burbujaPropia: { backgroundColor: colors.primary, borderBottomRightRadius: 4 },
  texto: { color: colors.text, fontSize: font.sizes.md, lineHeight: 22 },
  textoPropio: { color: colors.textOnPrimary },
  barra: { flexDirection: 'row', alignItems: 'flex-end', gap: spacing.sm },
  input: {
    flex: 1,
    minHeight: 48,
    maxHeight: 120,
    backgroundColor: colors.card,
    borderRadius: radius.sm,
    borderWidth: 1.5,
    borderColor: colors.inputBorder,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: font.sizes.md,
    color: colors.text,
  },
  enviar: { width: 48, height: 48, borderRadius: radius.sm, backgroundColor: colors.accent, alignItems: 'center', justifyContent: 'center' },
  inactivo: { opacity: 0.5 },
});
