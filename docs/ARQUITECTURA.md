# Arquitectura de AlquiLibre

## Principios

- **Offline primero:** todo vive en SQLite dentro del dispositivo; no hay servidor.
- **Sin costos:** ninguna dependencia de pago ni suscripción.
- **Simple de evolucionar:** pantallas en `app/`, lógica de datos en `src/db/`, utilidades en `src/lib/`.

## Capas

| Carpeta | Responsabilidad |
|---|---|
| `app/` | Rutas y pantallas (Expo Router, rutas por archivo) |
| `src/db/` | Esquema, migraciones y consultas SQLite |
| `src/components/` | Componentes reutilizables de interfaz |
| `src/lib/` | Formato de montos y fechas, exportación CSV, utilidades puras |
| `src/theme.ts` | Nombre de la app y tokens de color (espejo de `tailwind.config.js`) |
| `src/db/cuentas.ts`, `src/lib/sesion.ts`, `src/lib/roles.ts` | Cuentas locales con hash y sal, sesión y permisos por rol |
| `tailwind.config.js`, `global.css` | NativeWind: estilos con clases Tailwind |

## Interfaz

Estilos con **NativeWind** (`className`) sobre React Native; los degradados usan `expo-linear-gradient`. Paleta y mockups en [PROMPTS-IMAGENES.md](PROMPTS-IMAGENES.md). Los valores de `tailwind.config.js` y `src/theme.ts` deben coincidir.

## Bloqueo local

No hay servidor. Las cuentas viven en `alquilibre-cuentas.db` (contraseña SHA-256 con sal); cada dueño tiene su propia base de datos y sus encargados trabajan sobre ella. `app/(app)/_layout.tsx` exige sesión y abre la base del titular con `SQLiteProvider`. En la web se usa el SQLite real del navegador (wasm, cabeceras COOP/COEP en `metro.config.js`).

## Migraciones

El esquema se versiona con `PRAGMA user_version`. Cada elemento de `MIGRACIONES` en `src/db/schema.ts` se aplica una sola vez y en orden. Para cambiar tablas, agregá una migración nueva al final; nunca edites una ya publicada.

## Modelo de datos

### `propiedades`

- `id`
- `nombre`
- `direccion`
- `monto_mensual`

### `inquilinos`

- `id`
- `propiedad_id`
- `nombre`
- `telefono`
- `dia_cobro`
- `fecha_ingreso`
- `garantia`
- `fin_contrato` (migración 2)
- `fecha_baja` (migración 2)

### `pagos`

- `id`
- `inquilino_id`
- `periodo`
- `monto`
- `fecha`
- `recibo_nro`

## Distribución

Se distribuye como APK con `npm run build:apk` (EAS Build local, sin costo) o se prueba con Expo Go durante el desarrollo.
