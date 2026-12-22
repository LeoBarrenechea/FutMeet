# FutMeet — App móvil (Expo + React Native)

Cliente móvil de FutMeet. **Expo SDK 54** (fijado para que funcione con Expo Go del móvil), TypeScript, **Expo Router**, TanStack Query y axios.

## Requisitos
- El **backend** corriendo y accesible en la red local:
  ```bash
  # desde la carpeta raíz del proyecto (backend FastAPI)
  uvicorn app.main:app --host 0.0.0.0 --port 8000
  ```
  `--host 0.0.0.0` es imprescindible para que el móvil llegue a tu PC.
- Móvil y PC en la **misma red WiFi**.
- App **Expo Go** instalada en el móvil (SDK 54).
- Si el móvil no conecta, revisa el **firewall de Windows** (permitir el puerto 8000).

## Arrancar
```bash
cd frontend
npx expo start
```
Escanea el QR con Expo Go. La URL del backend se detecta automáticamente a partir
de la IP de tu PC (ver `src/config.ts`).

## Estructura
```
app/                      # rutas (Expo Router, enrutado por archivos)
  _layout.tsx             # providers (QueryClient, Auth) + Stack raíz
  index.tsx               # redirige al acceso o a las pestañas según la sesión
  (auth)/acceso.tsx       # entrar y crear cuenta (si hay sesión, va a las pestañas)
  (tabs)/                 # Inicio / Partidos / Crear / Perfil (gate: exige sesión)
src/
  config.ts               # URL del backend (auto-IP en desarrollo)
  theme/                  # colores, spacing, tipografía
  api/                    # client axios (JWT + refresh) + auth/usuarios/partidos
  auth/                   # AuthContext + almacenamiento seguro del token
  components/             # piezas de la interfaz (Cabecera, Campo, Camiseta, Button, Input…)
```

## Estado actual
- ✅ Login, registro y auto-login (sesión persistida con expo-secure-store).
- ✅ Refresh de token automático en 401.
- ✅ Pestañas: Inicio, Partidos (próximos y jugados), Crear y Perfil.
- ✅ Sala/chat en tiempo real por WebSocket (toca un partido para entrar).
- ⏳ Pendiente: evaluar jugadores, amigos, push, recuperar contraseña.

> ⚠️ El chat necesita la migración `002_sala_chat.sql` aplicada en la base de datos.

## Verificación
```bash
npx tsc --noEmit        # typecheck
npx expo export --platform android --output-dir /tmp/x   # bundle de prueba
```
