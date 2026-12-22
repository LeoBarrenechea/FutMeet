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
  index.tsx               # redirige a login o a tabs según sesión
  (auth)/                 # login + registro (gate: si hay sesión, va a tabs)
  (tabs)/                 # Inicio / Partidos / Crear / Perfil (gate: exige sesión)
src/
  config.ts               # URL del backend (auto-IP en desarrollo)
  theme/                  # colores, spacing, tipografía
  api/                    # client axios (JWT + refresh) + auth/usuarios/partidos
  auth/                   # AuthContext + almacenamiento seguro del token
  components/             # Button, Input, Card, Screen, PartidoItem
```

## Estado actual
- ✅ Login, registro y auto-login (sesión persistida con expo-secure-store).
- ✅ Refresh de token automático en 401.
- ✅ Tabs: Inicio, Últimos partidos, Crear partido, Perfil (con edición y logout).
- ✅ Sala/chat en tiempo real por WebSocket (toca un partido para entrar).
- ⏳ Pendiente: evaluar jugadores, amigos, push, recuperar contraseña.

> ⚠️ El chat todavía no funciona: falta una migración. **No aplicar `db/002_sala_chat.sql` en su versión actual**.

## Verificación
```bash
npx tsc --noEmit        # typecheck
npx expo export --platform android --output-dir /tmp/x   # bundle de prueba
```
