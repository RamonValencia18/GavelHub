# GavelHub Móvil

Aplicación móvil de GavelHub para el postor. Permite iniciar sesión, consultar los lotes en curso y próximos, revisar el historial de ofertas, ofertar y recibir avisos cuando alguien supera una oferta.

Está hecha con Expo SDK 58, React Native y Expo Router. Consume la misma API de `gavelhub-dominio` y no tiene base de datos propia.

## Requisitos

- Node.js 20 o superior
- La API de `gavelhub-dominio` corriendo (ver el README de la raíz)
- Expo Go en el teléfono, o un APK generado con EAS
- El teléfono y la computadora conectados a la misma red Wi-Fi

## Cómo correrlo

```bash
cd gavelhub-movil
npm install
```

Crea el archivo `.env` a partir del ejemplo.

```powershell
Copy-Item .env.example .env
```

En `.env` pon la IP de la computadora donde corre la API. En el teléfono `localhost` apunta al propio teléfono, no a tu computadora. La IP se consulta con `ipconfig` (dirección IPv4).

```env
EXPO_PUBLIC_API_URL=http://192.168.1.85:3000
```

Arranca el servidor de desarrollo y escanea el código QR con Expo Go.

```bash
npx expo start --clear
```

## Cuentas de prueba

Las crea el seed de la API (`npm run seed` en `gavelhub-dominio`).

| Correo | Contraseña |
|---|---|
| postor4082@gavelhub.com | 12345678 |
| postor2904@gavelhub.com | 12345678 |

Para probar las notificaciones entra en el teléfono con una cuenta y, desde el portal web, oferta con la otra en un lote en curso. El aviso llega en menos de 15 segundos.

## Generar el APK

El perfil `preview` de `eas.json` genera un APK instalable. La URL de la API del APK se define en ese mismo perfil, porque el `.env` no se sube a EAS.

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

Al terminar, EAS muestra un enlace y un código QR para descargar el APK en el teléfono.

Si cambia la IP de la computadora, actualiza `EXPO_PUBLIC_API_URL` en `eas.json` y vuelve a generar el APK. Como la API se expone por HTTP, `app.json` habilita el tráfico sin cifrar con `expo-build-properties`.

La llave de firma la guarda EAS. Los archivos `.jks`, `.p12`, `.p8`, `.key` y `.env` están excluidos en `.gitignore`.

## Pantallas

| Ruta | Pantalla | Qué hace |
|---|---|---|
| `/` | Inicio de sesión | Correo y contraseña, con opción para mostrar la contraseña |
| `/catalogo` | Catálogo | Lotes en curso y próximos, filtro, actualización cada 15 segundos y cierre de sesión |
| `/lote/[id]` | Detalle del lote | Galería, oferta actual, cuenta regresiva, consola de oferta e historial |

## Capacidad del dispositivo

Notificaciones locales con `expo-notifications` y vibración con `expo-haptics`.

- El permiso se pide al abrir el catálogo, después de crear el canal de Android.
- Si el permiso se niega, el catálogo muestra un aviso con un botón para abrir los ajustes. Al regresar a la app se vuelve a leer el permiso.
- En el detalle aparece un aviso dentro de la pantalla, con vibración, cuando pierdes el primer lugar.
- Los avisos funcionan con la app abierta. Con la app cerrada harían falta notificaciones push.

En Expo Go aparecen dos advertencias de `expo-notifications` sobre notificaciones push. Son normales, porque la app solo usa notificaciones locales.

## Estructura

```
src/
├── app/           Rutas de Expo Router (login, catálogo y detalle)
├── api/           Cliente de axios, sesión y servicios de la API
├── capacidades/   Notificaciones y vibración
├── componentes/   Componentes reutilizables
├── dominio/       Tipos y reglas del lote reutilizadas del portal
├── estilos/       Estilos de cada pantalla y componente
├── hooks/         Carga de datos, avisos y permisos
└── theme/         Colores y tipografía
```

## Problemas comunes

- **"No hay conexión con el servidor".** Revisa que la API esté corriendo, que la IP de `.env` sea la de tu computadora y que el teléfono esté en la misma red Wi-Fi. Si sigue fallando, permite Node.js en el firewall de Windows para redes privadas.
- **"Sesión expirada".** El token venció. Vuelve a iniciar sesión.
- **No llegan notificaciones.** Acepta el permiso al abrir el catálogo, o actívalo desde los ajustes del teléfono.
