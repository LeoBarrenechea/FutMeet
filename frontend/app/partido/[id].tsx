import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { Comentario } from '../../src/api/types';
import { useAuth } from '../../src/auth/AuthContext';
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
    <Screen padded={false}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={12}>
          <Ionicons name="arrow-back" size={26} color={colors.textOnPrimary} />
        </Pressable>
        <View style={styles.headerCenter}>
          <Text style={styles.title}>Sala del partido</Text>
          <Text style={styles.estado}>{conectado ? 'En línea' : 'Conectando…'}</Text>
        </View>
        <View style={{ width: 26 }} />
      </View>

      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
      >
        {cargandoHistorial ? (
          <ActivityIndicator color={colors.textOnPrimary} style={{ marginTop: spacing.xl }} />
        ) : (
          <FlatList
            ref={listRef}
            data={mensajes}
            keyExtractor={(m) => String(m.id_comentario)}
            renderItem={({ item }) => (
              <Burbuja mensaje={item} propio={item.id_usuario === usuario?.id_usuario} />
            )}
            contentContainerStyle={styles.lista}
            onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
            ListEmptyComponent={<Text style={styles.vacio}>Sé el primero en escribir 👋</Text>}
          />
        )}

        <View style={styles.inputBar}>
          <TextInput
            style={styles.input}
            value={texto}
            onChangeText={setTexto}
            placeholder="Escribe un mensaje…"
            placeholderTextColor={colors.placeholder}
            multiline
            maxLength={300}
            onSubmitEditing={onEnviar}
          />
          <Pressable style={styles.enviar} onPress={onEnviar} disabled={!texto.trim()}>
            <Ionicons name="send" size={20} color={colors.textOnPrimary} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}

function Burbuja({ mensaje, propio }: { mensaje: Comentario; propio: boolean }) {
  return (
    <View style={[styles.burbujaWrap, propio ? styles.derecha : styles.izquierda]}>
      {!propio ? (
        <Text style={styles.autor}>{mensaje.de_nombre || mensaje.de_usuario}</Text>
      ) : null}
      <View style={[styles.burbuja, propio ? styles.burbujaPropia : styles.burbujaOtro]}>
        <Text style={[styles.texto, propio && styles.textoPropio]}>{mensaje.de_comentario}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.md,
  },
  headerCenter: { alignItems: 'center' },
  title: { color: colors.textOnPrimary, fontSize: font.sizes.lg, fontWeight: font.weights.bold },
  estado: { color: colors.textOnPrimary, opacity: 0.8, fontSize: font.sizes.sm },
  lista: { padding: spacing.lg, gap: spacing.sm },
  vacio: { color: colors.textOnPrimary, opacity: 0.85, textAlign: 'center', marginTop: spacing.xl },
  burbujaWrap: { maxWidth: '80%' },
  izquierda: { alignSelf: 'flex-start' },
  derecha: { alignSelf: 'flex-end' },
  autor: { color: colors.textOnPrimary, opacity: 0.85, fontSize: font.sizes.sm, marginBottom: 2, marginLeft: spacing.sm },
  burbuja: { paddingHorizontal: spacing.md, paddingVertical: spacing.sm, borderRadius: radius.lg },
  burbujaOtro: { backgroundColor: colors.card, borderBottomLeftRadius: 4 },
  burbujaPropia: { backgroundColor: colors.primaryDark, borderBottomRightRadius: 4 },
  texto: { color: colors.text, fontSize: font.sizes.md },
  textoPropio: { color: colors.textOnPrimary },
  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: spacing.sm,
    padding: spacing.md,
    backgroundColor: colors.bgDark,
  },
  input: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    maxHeight: 120,
    fontSize: font.sizes.md,
    color: colors.text,
  },
  enviar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
