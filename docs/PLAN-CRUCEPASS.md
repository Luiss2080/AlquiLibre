# Plan: AlquiLibre con la calidad de CrucePass

> Lista corta de lo que falta para que la app quede completa, funcional y con la fórmula visual de CrucePass. Se marca cada punto al terminarlo.

## Diagnóstico (antes)

- En el navegador la app usaba **datos simulados** (`src/dev/sqlite-web.tsx`): nada se guardaba.
- Login con **una sola cuenta** guardada en texto plano en `expo-secure-store` (en web, en memoria: se perdía al recargar). Sin roles, sin cambio de contraseña, sin acceso rápido de prueba.
- Inicio y las pestañas ya tenían cabecera ilustrada, pero **todas las pantallas apiladas** (formularios, detalle, registrar pago, recibo, morosos, resumen) usaban la barra nativa azul, campos rectangulares sin ícono y fondo gris sin hoja.
- `Alert.alert` en toda la app (en web no se ve igual y rompe el estilo).
- Faltaban: borrar inquilino sin pagos (RN-08), aviso al salir con cambios sin guardar, lista de recibos, buscador, nota del pago (SPEC §5), datos del dueño en el recibo.
- Imágenes sueltas en `assets/images`, sin catálogo central; faltaban casi todas las del [IMAGENES-CODEX.md](IMAGENES-CODEX.md).

## Tareas

### Base
- [x] SQLite real en web (wasm + COOP/COEP en `metro.config.js`).
- [ ] Kit de UI reutilizable en `src/components/ui/` (Pantalla, EncabezadoApp, Hoja, Campo, BotonDegradado, BotonSecundario, AccesoRapido, IconoMarca, OpcionHoja/HojaApp, DialogoApp/Dialogos, Aviso, Chips, Buscador, Aparece, Pulsa, ImagenFondo, ImagenAncha, TituloSeccion, FilaDato, CuentasDemo) y `src/ui/tokens.ts`.
- [ ] Catálogo central de imágenes `src/ui/imagenes.ts`.

### Cuentas y sesión
- [ ] Cuentas locales en SQLite (`alquilibre-cuentas.db`) con contraseña SHA-256 + sal (expo-crypto).
- [ ] Roles: **Dueño/a** (todo) y **Encargado/a de cobros** (cobra, emite recibos y avisa; no crea ni borra propiedades, no da de baja, no toca ajustes ni el equipo).
- [ ] Datos de cada titular en su propia base; el encargado trabaja sobre la base de su titular.
- [ ] Login nuevo con fila «Acceso rápido de prueba» (`CuentasDemo`, solo `__DEV__`), Recordarme, ¿Olvidaste tu contraseña? (código de recuperación offline), crear cuenta, cambiar contraseña y cerrar sesión.
- [ ] Cuentas y datos de demostración: Dueña (con morosos), Encargado y Nuevo (vacío). `docs/CREDENCIALES.md`.
- [ ] Importar la cuenta antigua de `expo-secure-store` sin perder sus datos.

### Funcionalidades
- [ ] Tipo de propiedad con catálogo de imágenes (departamento, casa, cuarto, local, oficina, garaje).
- [ ] Nota y método de pago (efectivo, transferencia, QR) y quién lo registró; se muestran en el recibo.
- [ ] Datos del dueño para el recibo (Ajustes).
- [ ] Pantalla Recibos con buscador.
- [ ] Buscador y filtros en Propiedades e Inquilinos; ver inquilinos dados de baja.
- [ ] Detalle de inquilino; borrar inquilino sin pagos (RN-08).
- [ ] Aviso al salir de un formulario con cambios.
- [ ] Equipo: el dueño crea y quita encargados.
- [ ] Diálogos propios en lugar de `Alert.alert`.
- [ ] Pruebas unitarias de la lógica nueva (hash, roles, tipos, filtros, sembrado).

### Interfaz (fórmula CrucePass en todas las pantallas)
- [ ] Login, crear cuenta, recuperar acceso.
- [ ] Inicio, Propiedades, Inquilinos, Ajustes y barra inferior.
- [ ] Formularios de propiedad, inquilino, pago y contraseña.
- [ ] Detalle de propiedad e inquilino, recibo, morosos, resumen mensual, recibos, equipo.

### Imágenes (Codex)
- [ ] Generar las del IMAGENES-CODEX.md en `assets/images/<tipo>/` y revisarlas una por una.
- [ ] Ícono, ícono adaptable, splash y favicon en `app.json`.

### Verificación
- [ ] `npx tsc --noEmit`, `npm test`, `npx expo lint`.
- [ ] Capturas en el navegador (412×915) de todas las pantallas de cada rol, con errores de validación y flujos completos.
