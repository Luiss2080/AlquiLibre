# Auditoría de AlquiLibre (tercera vuelta)

Fecha: 23/12/2026 · Rama `estilo-crucepass` · Revisión hecha leyendo el código de `app/` y `src/`,
recorriendo la app en el navegador (celular 412×915 y tablet 820×1180) y comparando con las
capturas de CrucePass (`CrucePass/docs/capturas/app`).

La app no tiene backend: todo vive en SQLite del teléfono (o del navegador). Por eso la sección de
seguridad revisa la base local, las contraseñas y los intentos, no rutas de servidor.

| # | Área | Hallazgo | Gravedad | Arreglo |
|---|---|---|---|---|
| 1 | Permisos por rol | El encargado veía en Inicio el **monto cobrado del mes** y el total esperado, aunque el rol dice «no ve el resumen de ingresos». | alta | Para el encargado, la tarjeta principal muestra **lo que falta cobrar** (pendiente) y el avance en porcentaje; no muestra el total cobrado ni el esperado. Decisión documentada en CREDENCIALES y SPEC. |
| 2 | Respaldo | Restaurar obligaba a abrir el `.json`, copiar todo el texto y pegarlo: en un teléfono es casi imposible. | alta | Botón **«Elegir archivo de respaldo»** con `expo-document-picker`; pegar el texto queda como alternativa. |
| 3 | Seguridad local | El inicio de sesión y la recuperación con código no limitaban los intentos: con el teléfono en la mano se podía probar contraseñas sin freno. | media | Tras 5 intentos fallidos se bloquea 30 s (y se duplica en cada bloqueo, hasta 5 min). Lógica pura en `src/lib/intentos.ts` con pruebas. |
| 4 | Validaciones | Un pago se podía registrar con **fecha futura**. | media | `validarPago` rechaza fechas posteriores a hoy (con prueba). |
| 5 | Validaciones | Se podían crear dos propiedades con el **mismo nombre**, que luego se confunden en Cobrar y en los recibos. | baja | El formulario avisa si el nombre ya existe (sin distinguir mayúsculas ni tildes). |
| 6 | Flujos | Equipo: «Quitar del equipo» y «Poner contraseña nueva» no tenían manejo de errores y quitar no confirmaba con un mensaje. | media | `try/catch` con aviso de error y toast de confirmación en los dos. |
| 7 | Flujos | Dar de baja a un inquilino no confirmaba nada al terminar ni atrapaba errores. | media | Toast «… dado de baja; la propiedad quedó libre» y aviso si falla (en el detalle del inquilino y de la propiedad). |
| 8 | Responsive | En tablet el **login ocupa todo el ancho** (tarjeta de 790 px); registro y recuperar ya iban centrados. | media | Tarjeta del login centrada con ancho máximo de 520 px. |
| 9 | Pantalla | No había **tema oscuro**. | media | Tema Claro / Oscuro / Sistema en Preferencias, guardado, con paleta oscura en `tailwind.config.js` (variables CSS) y variantes `dark:`. |
| 10 | Accesibilidad | El **tamaño de texto** no se podía ajustar desde la app. | media | Preferencia Normal / Grande / Muy grande que escala todos los textos (variable `--escala-texto`). |
| 11 | Rendimiento | Historial y Recibos pintan **todos** los pagos de una vez (con años de uso son cientos de filas dentro de un ScrollView). | media | Se muestran de a 40 con «Mostrar más» al final; los totales siguen contando todo. |
| 12 | Pruebas | Solo había pruebas de lógica (`src/lib`); ninguna de pantallas o componentes. | media | Pruebas de componentes con `@testing-library/react-native` (Aviso, Chips, Campo) y de la lógica nueva (intentos, tema, nombre repetido, fecha futura). |
| 13 | Consistencia | Colores de fondo blancos y textos fijos en `StyleSheet` (pie de Pantalla, hojas, diálogos, barra) que no siguen el tema. | baja | Pasan a clases de tokens (`bg-superficie`, `text-tinta`…) o a la paleta del tema (`useColores`). |
| 14 | Docs | README y PANTALLAS no mencionan tema oscuro, tamaño de texto ni elegir archivo de respaldo. | baja | Actualizados al final de la vuelta. |
| 15 | Flujos | «Quitar del equipo» al encargado de prueba no duraba: al reiniciar, el sembrado lo volvía a crear. | media | El encargado de prueba se crea solo junto con la dueña (`sembrarCuentasDemo`); verificado que después el login lo rechaza. |
| 16 | Reglas | El formulario de propiedad decía «el nuevo monto aplica desde el próximo cobro», pero el cambio se aplicaba en el acto y alteraba el saldo del mes en curso (caso borde del SPEC §7). | alta | Migración 8: con inquilino el monto se programa (`monto_nuevo`, `monto_desde`) y se aplica al empezar el mes siguiente; libre cambia en el acto. Chip «Bs X desde ene 2027» en el detalle. Pruebas en `alquiler.test.ts` y `alquiler-db.test.ts`. |
| 17 | Alcance | La propuesta v2 pedía registrar qué pasó con la garantía al cerrar (RP-02) y actas con fotos que no cambian al firmarse (RP-03); no existían. | media | Pantalla Dar de baja con destino de la garantía; actas de entrega y devolución por ambiente con firma y comparación. Triggers en la base (migración 7). |
| 18 | Pruebas | Las reglas de la capa de datos (`src/db`) no tenían pruebas: solo la lógica pura. | media | Pruebas sobre SQLite real con `node:sqlite` (`src/db/__tests__`): migraciones, RN-01, 02, 03, 05, 08, actas y 1.000 registros. CI pasa a Node 22. |
| 19 | Navegación | Se revisó el error de JornalCheck (`SQLiteProvider` con `onInit` nuevo en cada render vuelve al Inicio). | — | Aquí no ocurre: `onInit={migrarBaseDeDatos}` es una función del módulo y la `key` es la base de la sesión. Verificado en el navegador: cambiar tema y tamaño de texto y guardar el perfil dejan la pantalla donde estaba. |

Estado: los 19 hallazgos están resueltos (el 19 no necesitaba cambio).

## Revisado y sin problemas

- **Flujos de punta a punta** (dueña, encargado y cuenta nueva): Cobrar, registrar pago con saldo
  parcial, recibo en PDF, reclamos con etapas, favoritos, notificaciones, morosos con WhatsApp,
  estadísticas, resumen mensual, perfil y cambio de contraseña. Todos tienen estado de carga
  (esqueleto o indicador), estado vacío con ilustración y mensaje de error.
- **Comparación con CrucePass**: la app ya tiene hojas con curva de acento, íconos con degradado,
  barra inferior flotante con botón central, contadores animados, chips de filtro, toasts, hojas
  deslizantes con buscador, encabezado con imagen y acceso rápido de prueba. Lo que faltaba de
  CrucePass era el ajuste de apariencia en Preferencias (tema y texto), cubierto en #9 y #10.
- **Validaciones**: montos en formato boliviano (`1.500,50`), fechas reales, día de cobro 1–31,
  fin de contrato posterior al ingreso, un solo inquilino vigente por propiedad (RN-01), no pagar
  más que el saldo ni un período completo (RN-02), números de recibo únicos (índice único).
- **Contraseñas**: SHA-256 con sal y 64 rondas; «Recordarme» guarda solo el id; el respaldo no
  incluye contraseñas. Las consultas usan parámetros (`?`), sin SQL armado con texto del usuario.
- **Permisos**: cada pantalla del dueño (Equipo, Respaldo, Datos del recibo, Estadísticas,
  formularios) revisa `usePermiso` y muestra «Solo el dueño» si el encargado entra por enlace.
- **Accesibilidad**: los `Pressable` llevan `accessibilityRole` y etiqueta; los botones redondos
  miden 44 px o más; los íconos decorativos quedan fuera del lector.
- **Textos**: en tú, sin emojis; íconos vectoriales (Ionicons y FontAwesome 6 para las redes).

## Cumplimiento de documentos

Cada ítem de cada documento, con su estado y dónde se cumple. Estados: **hecho** (ya estaba),
**hecho ahora** (en esta vuelta) e **imposible aquí** (necesita un teléfono físico, un servicio
externo pagado o una decisión tuya; se explica por qué). Las pruebas están en
`src/lib/__tests__/`, `src/db/__tests__/` (SQLite real) y `src/components/__tests__/`; las
capturas se tomaron en el navegador a 412×915 y 820×1180.

### ROADMAP.md

| Ítem | Estado | Dónde |
|---|---|---|
| Fase 1 — la app abre, navega y CI en verde | hecho | `app/_layout.tsx`, `.github/workflows/ci.yml` (lint, tsc, test) |
| Fase 2 — ocupar y liberar sin perder historial | hecho | `src/db/inquilinos.ts` (`darDeBaja`), `reglas-db.test.ts` RN-01 y RN-08 |
| Fase 3 — morosos con 5 casos | hecho | `pagos.test.ts` (al día, atrasado, parcial, sin pago, vencido, de baja) |
| Fase 4 — recibos correlativos nunca repetidos | hecho | `recibo.test.ts`, índice único `idx_pagos_recibo_nro`, `reglas-db.test.ts` RN-05 |
| Fase 5 — notificaciones se programan y cancelan al cambiar datos | hecho (lógica) | `src/lib/notificaciones.ts` (`reprogramarAvisos` al editar y dar de baja), `avisos.test.ts`; ver llegar el aviso: imposible aquí (teléfono) |
| Post-MVP: modo oscuro | hecho ahora | `src/ui/tema.ts`, `src/ui/AplicarTema.tsx`, Preferencias, `tema.test.ts` |
| Post-MVP: búsqueda y filtros, estadísticas | hecho | `historial.tsx`, `estadisticas.tsx`, `historial.test.ts` |
| Post-MVP: respaldo y restauración | hecho ahora (elegir archivo) | `respaldo.tsx`, `src/lib/archivo*.ts`, `respaldo.test.ts` |
| Post-MVP: Google Play | imposible aquí | Pago de USD 25 y cuenta de desarrollador: decisión tuya |
| Post-MVP: sincronización entre dispositivos | imposible aquí | Necesita un servidor; la app es offline por diseño |
| Indicadores: tareas, historias, reglas con prueba | hecho | Ver tablas de PLANNING, SPEC y PRUEBAS abajo |

### PLANNING.md y BACKLOG.md (mismas 36 tareas)

| Ítem | Estado | Dónde |
|---|---|---|
| DoD: lint, tsc y test sin errores | hecho | `npm run lint`, `npx tsc --noEmit`, `npm test` (0 fallos al cierre) |
| DoD: funciona en modo avión | hecho | Sin red en ninguna función (SQLite local, PDF local); en el teléfono con el APK: imposible aquí |
| DoD: estados vacío, carga y error | hecho ahora (error) | `Aviso`, `Cargando`/esqueletos, `ErrorCarga` en todas las listas |
| DoD: datos persisten | hecho | SQLite (`expo-sqlite`, OPFS en web) |
| DoD: regla con prueba; CHANGELOG | hecho | `PRUEBAS.md` §2; `CHANGELOG.md` |
| F1-T1 abrir en Expo Go | hecho en el navegador | `npx expo start --web`; Expo Go: imposible aquí (teléfono) |
| F1-T2 base que se crea y migra sola | hecho | `src/db/index.ts`, `esquema.test.ts` |
| F1-T3 NativeWind y navegación | hecho | `tailwind.config.js`, `babel.config.js`, `metro.config.js`, `global.css`, `app/(app)/(tabs)` |
| F1-T4 tokens y `Pantalla` | hecho | `src/ui/tokens.ts`, `src/ui/tema.ts`, `src/components/ui/Pantalla.tsx` |
| F1-T5 Inicio tipo panel | hecho | `app/(app)/(tabs)/index.tsx` |
| F1-T6 CI | hecho | `.github/workflows/ci.yml` (Node 22) |
| F2-T1 consultas | hecho | `src/db/propiedades.ts`, `src/db/inquilinos.ts` |
| F2-T2 migración 2 y RN-01 | hecho | `schema.ts`, `crearInquilino` con `ERROR_OCUPADA`, `reglas-db.test.ts` |
| F2-T3 listas y formularios con vacíos | hecho | `propiedades.tsx`, `inquilinos.tsx`, `propiedad-form.tsx`, `inquilino-form.tsx` |
| F2-T4 baja y no borrar con pagos | hecho | `baja/[id].tsx` (ahora con garantía), `eliminarInquilino`, `reglas-db.test.ts` |
| F2-T5, F2-T6, F2-T7 validaciones y pruebas | hecho | `validacion.ts`, `validacion.test.ts` |
| F2-T8, F3-T8, F4-T7, F5-T7 teléfono real en modo avión | imposible aquí | Necesitan el teléfono; ROADMAP y CHANGELOG sí están al día |
| F3-T1 migración 3, período y parciales | hecho | `schema.ts`, `registrarPago`, `reglas-db.test.ts` |
| F3-T2 función pura de saldo y morosidad | hecho | `src/lib/pagos.ts`, `pagos.test.ts` |
| F3-T3 Morosos | hecho | `morosos.tsx` |
| F3-T4 historial por propiedad | hecho | `propiedad/[id].tsx` (`listarPagosPorPropiedad`) |
| F3-T5 no duplicar período completo | hecho | `validarPago`, `registrarPago` («Este período ya está completo») |
| F3-T6, F3-T7 | hecho | `pagos.test.ts` (incluye fecha futura, hecho ahora) |
| F4-T1 correlativo en la misma transacción | hecho | `registrarPago` y `asegurarNumeroRecibo` con `withTransactionAsync` |
| F4-T2 plantilla HTML para expo-print | hecho | `src/lib/recibo.ts` (`htmlRecibo`) |
| F4-T3 compartir por WhatsApp | hecho | `src/lib/compartir.ts`; compartir el PDF en el teléfono: imposible aquí |
| F4-T4 reimpresión con el mismo número | hecho | `recibo.test.ts` «la reimpresión es idéntica» |
| F4-T5, F4-T6 | hecho | `recibo.test.ts` |
| F5-T1 avisos de cobro y 30/7 días | hecho | `src/lib/avisos.ts`, `avisos.test.ts` |
| F5-T2 reprogramar al editar o dar de baja | hecho | `reprogramarAvisos` en formulario de inquilino y en `baja/[id].tsx` |
| F5-T3 Resumen mensual | hecho | `resumen-mensual.tsx`, `resumen.test.ts` |
| F5-T4 Ajustes y bloqueo con PIN o biometría | hecho ahora (PIN y huella) | `ajustes.tsx`, `preferencias.tsx`, `src/lib/bloqueo.ts`, `PantallaBloqueo.tsx`, `bloqueo.test.ts`; la huella real: imposible aquí (teléfono) |
| F5-T5, F5-T6 | hecho | `avisos.test.ts`, `resumen.test.ts`, `bloqueo.test.ts` |
| Criterios de aceptación de cada fase (HU-01 a HU-06) | hecho | Ver SPEC abajo |
| Lanzamiento: revisar historias | hecho ahora | Esta tabla |
| Lanzamiento: capturas para el README | hecho ahora | `docs/assets/capturas/`, `README.md` |
| Lanzamiento: textos, íconos y nombre en `app.json` | hecho | `app.json` (nombre, ícono, splash, `userInterfaceStyle: automatic`) |
| Lanzamiento: APK en un teléfono limpio; release v1.0.0 | imposible aquí | Necesita el SDK de Android y un teléfono; publicar es decisión tuya (sin Gradle ni prebuild en esta vuelta) |
| Lanzamiento: ideas a issues | imposible aquí | `docs/crear-issues.sh` usa tu cuenta de GitHub |
| BACKLOG ideas: restaurar eligiendo archivo, tamaño de letra | hecho ahora | `respaldo.tsx`; `preferencias.ts` (`escalaTexto`), `tailwind.config.js` |
| BACKLOG ideas: reclamos, favoritos y bandeja | hecho | `reclamos.tsx`, `favoritos.tsx`, `notificaciones.tsx` |

### SPEC.md

| Ítem | Estado | Dónde |
|---|---|---|
| RN-01 un inquilino vigente por propiedad | hecho | `crearInquilino`, `puedeAsignarInquilino`, `reglas-db.test.ts` |
| RN-02 período AAAA-MM no dos veces completo | hecho | `validarPago`, `registrarPago`, `pagos.test.ts`, `reglas-db.test.ts` |
| RN-03 pago parcial con saldo | hecho | `saldoPeriodo`, `pagos.test.ts`, `reglas-db.test.ts` |
| RN-04 morosidad, contrato vencido, de baja | hecho | `estadoCobro`, `pagos.test.ts` |
| RN-05 recibos correlativos | hecho | `recibo.test.ts`, `reglas-db.test.ts` |
| RN-06 garantía informativa | hecho | Se muestra y no descuenta; al cerrar se registra su destino (RN-11) |
| RN-07 avisos 30 y 7 días | hecho | `avisos.test.ts` |
| RN-08 con pagos no se borra | hecho | `eliminarInquilino`, migración 3 `RESTRICT`, `esquema.test.ts`, `reglas-db.test.ts` |
| RN-09 sesión, Recordarme, recuperación | hecho (+ límite de intentos y PIN ahora) | `src/db/cuentas.ts`, `cuenta.test.ts`, `intentos.test.ts`, `bloqueo.test.ts` |
| RN-10 encargado sin ingresos | hecho ahora | `index.tsx` (tarjeta «Falta cobrar»), `roles.test.ts` |
| RN-11, RN-12, RN-13 (nuevas) | hecho ahora | `actas.test.ts`, `esquema.test.ts`, `reglas-db.test.ts`, `alquiler*.test.ts` |
| HU-01 criterios 1 y 2 | hecho | Estado vacío «Agregar propiedad» (cuenta nueva); `validacion.test.ts` alquiler negativo |
| HU-02 criterios 1 y 2 | hecho | Captura de asignar inquilino; `ERROR_OCUPADA` «Da de baja al actual primero» |
| HU-03 criterios 1 y 2 | hecho | `pagos.test.ts` (día 8 con cobro el 5; 300 de 500) |
| HU-04 criterios 1 y 2 | hecho | `recibo.test.ts`; PDF con `expo-print` en `recibo/[id].tsx` |
| HU-05 criterio 1 (notificación con inquilino y fecha) | hecho (lógica) | `avisos.test.ts`; ver la notificación: imposible aquí (teléfono) |
| HU-05 criterio 2 (permiso denegado) | hecho | `ajustes.tsx` (`TEXTO_PERMISO`, botón para pedirlo); la app sigue sin permiso |
| HU-06 criterio 1 | hecho | `resumen-mensual.tsx`, `resumen.test.ts` |
| Criterios comunes (offline, persiste, errores junto al campo, vacíos) | hecho | `Campo` con `error`; `Aviso`; SQLite local |
| §5 pantallas: Inicio, Propiedades, Detalle de propiedad, Formulario de inquilino, Registrar pago (con nota), Morosos (WhatsApp), Login, Resumen (cambiar mes, exportar CSV), Ajustes | hecho | Rutas en PANTALLAS §1 |
| §7 contrato indefinido sin aviso | hecho | `avisos.test.ts` |
| §7 día 31 en meses cortos | hecho | `pagos.test.ts`, `avisos.test.ts` |
| §7 baja y propiedad reasignada: historial de ambos | hecho | `listarPagosPorPropiedad` por `inquilino_id`; `reglas-db.test.ts` RN-01 |
| §7 contrato vencido con saldo | hecho | `pagos.test.ts` |
| §7 pago adelantado: un pago por período | hecho | Registrar pago permite elegir el período |
| §7 cambio de alquiler a mitad de contrato aplica al próximo período | hecho ahora | Migración 8, `alquiler.test.ts`, `alquiler-db.test.ts` (hallazgo 16) |
| §8 offline total, privacidad | hecho | Sin red; respaldo sin contraseñas |
| §8 rendimiento: abre en menos de 2 s, listas con cientos de registros | hecho (datos) | Índices, listas de a 40, `volumen-db.test.ts` (1.000 pagos en menos de 2 s, unos 100 ms en uso normal); medir en un teléfono de gama baja: imposible aquí |
| §8 interfaz NativeWind con tokens; modo oscuro | hecho ahora | `tailwind.config.js` con variables, `global.css`, `dark:` |
| §8 español en tú, Bs, día/mes/año | hecho ahora (§12 «Ingresa») | `src/lib/format.ts`, `validacion.ts` |
| §8 usabilidad y accesibilidad (texto que respeta el sistema) | hecho ahora | Botones de 44 px o más, etiquetas; escala propia que se suma a la del sistema |
| §8 calidad en cada commit | hecho | CI con lint, tsc y test |
| §8 Android 8+, probado con Expo Go y APK | imposible aquí | Necesita el teléfono |
| §9 riesgos (recibos inmutables, olvido de contraseña, migraciones) | hecho | Índice único, código de recuperación, `user_version` |
| §10 historias y reglas con prueba; CHANGELOG | hecho ahora | Marcado en SPEC §10 |
| §10 teléfono real, APK, release | imposible aquí | Teléfono, SDK de Android y tu decisión de publicar |
| §12 mensajes estándar | hecho | `MSG` en `validacion.ts`, diálogos de borrado con el nombre |

### PANTALLAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| Las rutas del mapa (34 pantallas) | hecho | Todas existen en `app/` (rutas corregidas en §2.1–2.7) |
| Nuevas: Dar de baja, Acta, Comparar actas, Bloqueo | hecho ahora | `baja/[id].tsx`, `acta/[id].tsx`, `acta-comparar/[id].tsx`, `PantallaBloqueo.tsx` |
| Preferencias: tema, texto y bloqueo; Respaldo: elegir archivo | hecho ahora | `preferencias.tsx`, `respaldo.tsx` |
| Convención: una acción principal, errores junto al campo, vacío con botón | hecho | Kit `src/components/ui/` |
| Convención: borrar con confirmación y nombre; Deshacer en cambios rápidos | hecho | `dialogos.confirmar`, `toast` con Deshacer |
| Convención: tablet centrada con 2 o 3 columnas | hecho ahora (login) | `src/ui/responsive.ts`, `login.tsx` (hallazgo 8) |
| Convención: reducir movimiento; aviso al salir con cambios | hecho | `useReducirMovimiento`, `useAvisoCambios` |
| Frase de Google y Facebook en pantalla | corregido ahora | No hay esos botones (no funcionarían sin servidor); sí «Síguenos en redes» con íconos reales |
| Flujos HU-01 a HU-06 | hecho | Ver SPEC |

### PRUEBAS.md

| Ítem | Estado | Dónde |
|---|---|---|
| §2 RN-01 a RN-09 con prueba | hecho (RN-09 ahora) | Columna «Tipo» actualizada; RN-10 a RN-13 agregadas |
| §3 CP-01-1 a CP-06-1 | hecho | Columna «Resultado» con la prueba o captura; CP-05-1 en el teléfono: imposible aquí |
| §4 CB-01 a CB-04 | hecho (CB-04 ahora) | `avisos.test.ts`, `pagos.test.ts`, `alquiler*.test.ts` |
| §5 CD-01 a CD-04 | hecho ahora | `esquema.test.ts`, `reglas-db.test.ts`, `respaldo.test.ts`, `validacion.test.ts` |
| §5 CD-05 1.000 registros | hecho ahora (datos) | `volumen-db.test.ts`; fluidez en gama baja: imposible aquí |
| §6 regresión por fase | hecho | `npm test` completo |
| §7 matriz de dispositivos | imposible aquí | Teléfonos físicos (texto grande se probó con la escala 1,3 en el navegador) |
| §8 lanzamiento: CB, CD, permisos, consola limpia, README y CHANGELOG | hecho ahora | Capturas sin errores de consola |
| §8 lanzamiento: teléfono real, APK, modo avión, rotación | imposible aquí | Teléfono |

### DATOS.md, ARQUITECTURA.md, PLAN-CRUCEPASS.md, RELEASE.md, PROPUESTA.md, README.md

| Ítem | Estado | Dónde |
|---|---|---|
| DATOS: campos, validaciones y migraciones 1 a 6 | hecho | `schema.ts`, `validacion.ts` |
| DATOS: migraciones 7 y 8, RN-11 a RN-13 | hecho ahora | Documentadas en DATOS §6 y §8 |
| PLAN-CRUCEPASS: base, cuentas, funciones, interfaz, imágenes, verificación | hecho | Todo marcado |
| PLAN-CRUCEPASS: modo oscuro y tamaño de letra | hecho ahora | Preferencias |
| PLAN-CRUCEPASS: probar en el teléfono (sombras, foto, deslizar, importación de cuenta vieja) | imposible aquí | Teléfono |
| RELEASE §1 generar APK, §2 pruebas con APK, §3 release | imposible aquí | Teléfono, SDK de Android y tu decisión; los pasos ya se recorrieron en el navegador |
| RELEASE: capturas reales en el README | hecho ahora | `docs/assets/capturas/` |
| PROPUESTA RP-01, RP-04, RP-05 | hecho | RN-01, RN-02, RN-03/04 |
| PROPUESTA RP-02 garantía al cerrar | hecho ahora | `baja/[id].tsx`, `validarCierreGarantia`, `actas.test.ts` |
| PROPUESTA RP-03 acta firmada no se modifica; HU-03 acta por ambiente | hecho ahora | `acta/[id].tsx`, triggers de la migración 7, `esquema.test.ts` |
| PROPUESTA HU-02 contrato y aviso de fin; HU-05 mora con WhatsApp | hecho | `fin_contrato`, avisos; `morosos.tsx` |
| PROPUESTA §7 1.000 registros; §10 permiso denegado con alternativa | hecho ahora | `volumen-db.test.ts`; en el acta, sin permiso de cámara se ofrece la galería |
| PROPUESTA: entrevistas y piloto con clientes | imposible aquí | Necesitan personas reales: decisión tuya |
| README: características, capturas reales y modelo de datos | hecho ahora | `README.md` |
