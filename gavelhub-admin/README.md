# GavelHub · Panel de administración

Panel en Angular 22 para el administrador de la casa de subastas. Desde aquí se registran y programan lotes, se siguen las subastas en vivo, se revisa y anula el historial de ofertas, se registran pagos y entregas y se bloquea a participantes.

El panel no guarda datos por sí mismo. Todo lo consulta a la API `gavelhub-dominio`, así que la API debe estar corriendo antes de abrirlo.

## Requisitos

- Node.js 22 o superior
- Angular CLI instalado de forma global (`npm install -g @angular/cli`)
- La API `gavelhub-dominio` levantada y con la base de datos migrada (ver el README de la raíz del repositorio)

## Cómo correrlo

```bash
cd gavelhub-admin
npm install
ng serve
```

Abre http://localhost:4200 e inicia sesión con el `ADMIN_CORREO` y `ADMIN_PASSWORD` que configuraste en el `.env` de la API. Las cuentas de participante no pueden entrar al panel.

## Cómo apuntar el panel a la API

La dirección de la API se define en un solo lugar, en los archivos de `src/enviroments/`. Todos los servicios del panel la toman de ahí.

| Archivo | Se usa con | Valor por defecto |
|---|---|---|
| `src/enviroments/enviroment.development.ts` | `ng serve` | `http://localhost:3000` |
| `src/enviroments/enviroment.ts` | `ng build` | `http://localhost:3000` |

```ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000'
};
```

Angular escoge el archivo según la configuración del build. En `angular.json` la configuración `development` tiene un `fileReplacements` que sustituye `enviroment.ts` por `enviroment.development.ts`, así que

- Si tu API corre en otro puerto o en otra máquina, cambia `apiUrl` en `enviroment.development.ts`.
- Para un build de producción, pon en `enviroment.ts` la dirección donde esté publicada la API.

Si el panel corre en un origen distinto a `http://localhost:4200`, agrégalo también a los orígenes permitidos de CORS en `gavelhub-dominio/src/main.ts`, si no el navegador bloqueará las peticiones.

## Compilar para producción

```bash
ng build
```

El resultado queda en `dist/gavelhub-admin/browser` y se puede servir con cualquier servidor de archivos estáticos.

## Pantallas

| Ruta | Pantalla |
|---|---|
| `/login` | Inicio de sesión del administrador |
| `/admin/resumen` | Tablero de resumen (ruta inicial de `/admin`) |
| `/admin/lotes` | Listado de lotes con filtros por estado |
| `/admin/lotes/agregar` | Registrar lote (queda en borrador) |
| `/admin/lotes/:id/programar` | Programar apertura y cierre de la subasta |
| `/admin/lotes/:id/gestionar` | Editar o retirar un lote, o ver su ficha si ya cerró |
| `/admin/monitor` | Monitor en vivo de las subastas abiertas |
| `/admin/ofertas` | Historial de ofertas por lote y anulación |
| `/admin/ventas` | Ventas, pagos, entregas e incumplimientos |
| `/admin/usuarios` | Participantes y bloqueo |

Todas las rutas de `/admin` están protegidas por `authGuard`, que revisa que exista una sesión vigente con rol de administrador. Si no, regresa al login.

## Problemas comunes

- **El login dice que no hay conexión con el servidor.** La API no está corriendo o `apiUrl` apunta a otra dirección.
- **Error de CORS en la consola del navegador.** El origen del panel no está en la lista de CORS de la API.
- **Las fotos subidas no se ven.** Se guardan en `gavelhub-dominio/uploads` y las sirve la API, que debe estar corriendo.
