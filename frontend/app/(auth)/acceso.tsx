import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { mensajeError } from '../../src/api/errores';
import { Posicion } from '../../src/api/types';
import { useAuth } from '../../src/auth/AuthContext';
import { AvisoError } from '../../src/components/AvisoError';
import { Button } from '../../src/components/Button';
import { Cabecera } from '../../src/components/Cabecera';
import { Input } from '../../src/components/Input';
import { Pestanas } from '../../src/components/Pestanas';
import { PieAccion } from '../../src/components/PieAccion';
import { Screen } from '../../src/components/Screen';
import { SelectorPosicion } from '../../src/components/SelectorPosicion';
import { useTostada } from '../../src/components/Tostada';
import { colors, font, spacing } from '../../src/theme';

type Modo = 'entrar' | 'crear';
type Errores = Partial<Record<'usuario' | 'email' | 'contrasena' | 'general', string>>;

export default function AccesoScreen() {
  const { login, registrar } = useAuth();
  const avisar = useTostada();
  const [modo, setModo] = useState<Modo>('entrar');
  const [usuario, setUsuario] = useState('');
  const [nombre, setNombre] = useState('');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [posicion, setPosicion] = useState<Posicion>('todas');
  const [ayuda, setAyuda] = useState(false);
  const [errores, setErrores] = useState<Errores>({});
  const [loading, setLoading] = useState(false);
  const crear = modo === 'crear';

  /** Guarda lo escrito y quita el error de ese campo. */
  function alEscribir(campo: keyof Errores, guardar: (texto: string) => void) {
    return (texto: string) => {
      guardar(texto);
      setErrores((previos) => ({ ...previos, [campo]: undefined, general: undefined }));
    };
  }

  function validar(): Errores {
    const e: Errores = {};
    if (crear && usuario.trim().length < 3) e.usuario = 'Escribe al menos 3 caracteres';
    if (!email.trim()) e.email = 'Escribe tu correo';
    else if (!/^\S+@\S+\.\S+$/.test(email.trim())) e.email = 'Revisa el correo: falta algo, como en nombre@ejemplo.com';
    if (!contrasena) e.contrasena = 'Escribe tu contraseña';
    else if (crear && contrasena.length < 8) e.contrasena = 'Necesita al menos 8 caracteres';
    return e;
  }

  async function onSubmit() {
    if (loading) return;
    const encontrados = validar();
    setErrores(encontrados);
    if (Object.keys(encontrados).length) return;

    setLoading(true);
    try {
      // Al haber sesión, el layout cambia solo a las pestañas
      if (crear) {
        await registrar({
          de_usuario: usuario.trim(),
          de_email: email.trim(),
          de_contrasena: contrasena,
          de_nombre: nombre.trim() || undefined,
          de_pos_fav: posicion,
        });
        avisar('Cuenta creada. Ya estás dentro.');
      } else {
        await login(email.trim(), contrasena);
      }
    } catch (e) {
      const texto = mensajeError(e, crear ? 'No se pudo crear la cuenta' : 'No se pudo iniciar sesión');
      if (texto === 'El email ya está registrado') setErrores({ email: 'Ya hay una cuenta con este correo. Prueba a entrar.' });
      else if (texto === 'El nombre de usuario ya existe') setErrores({ usuario: 'Ese nombre ya está cogido. Prueba con otro.' });
      else setErrores({ general: texto });
    } finally {
      setLoading(false);
    }
  }

  return (
    <Screen>
      <Cabecera marca>
        <Pestanas
          opciones={[
            { valor: 'entrar', texto: 'Entrar' },
            { valor: 'crear', texto: 'Crear cuenta' },
          ]}
          valor={modo}
          onCambiar={(nuevo) => {
            setModo(nuevo);
            setErrores({});
          }}
        />
      </Cabecera>
      <ScrollView key={modo} keyboardShouldPersistTaps="handled" contentContainerStyle={styles.form}>
        <AvisoError texto={errores.general} />
        {crear ? (
          <>
            <Input
              label="Nombre de usuario"
              value={usuario}
              onChangeText={alEscribir('usuario', setUsuario)}
              placeholder="ej. lucas10"
              pista="Es único. Lo verán los demás jugadores."
              error={errores.usuario}
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username-new"
              maxLength={50}
            />
            <Input label="Nombre (opcional)" value={nombre} onChangeText={setNombre} placeholder="ej. Lucas" autoComplete="given-name" maxLength={50} />
          </>
        ) : null}
        <Input
          label="Correo electrónico"
          value={email}
          onChangeText={alEscribir('email', setEmail)}
          placeholder="tucorreo@ejemplo.com"
          error={errores.email}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          keyboardType="email-address"
          maxLength={100}
        />
        <Input
          clave
          label="Contraseña"
          value={contrasena}
          onChangeText={alEscribir('contrasena', setContrasena)}
          pista={crear ? 'Mínimo 8 caracteres' : undefined}
          error={errores.contrasena}
          autoComplete={crear ? 'new-password' : 'current-password'}
          maxLength={72}
          returnKeyType={crear ? 'done' : 'go'}
          onSubmitEditing={crear ? undefined : onSubmit}
        />
        {crear ? (
          <SelectorPosicion valor={posicion} onCambiar={setPosicion} />
        ) : (
          <View>
            <Pressable onPress={() => setAyuda(!ayuda)} accessibilityRole="button" accessibilityState={{ expanded: ayuda }} style={styles.olvido}>
              <Text style={styles.enlace}>¿Has olvidado la contraseña?</Text>
            </Pressable>
            {ayuda ? (
              <Text style={styles.ayuda}>
                Pídele a quien organiza la prueba que te ponga una nueva. Conservarás tu perfil y tus partidos.
              </Text>
            ) : null}
          </View>
        )}
      </ScrollView>
      <PieAccion>
        <Button title={crear ? 'Crear cuenta' : 'Entrar'} onPress={onSubmit} loading={loading} />
      </PieAccion>
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: { padding: spacing.lg, gap: spacing.lg },
  olvido: { minHeight: 44, justifyContent: 'center', alignSelf: 'flex-start' },
  enlace: { color: colors.primary, fontSize: font.sizes.md, fontWeight: font.weights.bold },
  ayuda: { color: colors.textMuted, fontSize: font.sizes.md, lineHeight: 23 },
});
