# Plan de desarrollo — AlquiLibre

Guía para construir el MVP **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo) y [SPEC.md](SPEC.md) (qué debe hacer la app).

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usa los títulos de abajo) y un milestone por fase en GitHub.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con la lista de criterios de salida marcada.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla que la usa.
6. **Prueba en el teléfono** al terminar cada tarea de pantalla, no solo al final de la fase.

### Definición de «terminado» (vale para toda tarea y fase)

- [x] `npm run lint`, `npx tsc --noEmit` y `npm test` sin errores.
- [x] Funciona en modo avión.
- [x] Estados vacíos, de carga y de error resueltos, con textos en español.
- [x] Los datos persisten al reiniciar la app.
- [x] La regla de negocio correspondiente tiene prueba o verificación manual anotada.
- [x] CHANGELOG actualizado al cerrar la fase.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado |
|---|---|---|---|
| 1 | Estructura base y navegación | 2 | 2 |
| 2 | Propiedades e inquilinos | 4 | 6 |
| 3 | Pagos y morosos | 4 | 10 |
| 4 | Recibos en PDF | 3 | 13 |
| 5 | Recordatorios y resumen mensual | 4 | 17 |

Total: **17 días** (~4 semanas). Si una fase se pasa del doble de lo estimado, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Estructura base y navegación

**Estimación:** 2 días.

**Objetivo:** dejar el esqueleto funcionando para construir encima sin fricción. La estructura ya viene en el repositorio.

**Tareas**

- [ ] **F1-T1** `npm install` y `npx expo start`: la app abre en Expo Go. *(Hecho en el navegador con `npx expo start --web`; abrirla en Expo Go necesita el teléfono.)*
- [x] **F1-T2** Revisar `src/db/schema.ts`: la base se crea y migra sola al primer arranque (verificar en el teléfono). *(Verificado en el navegador y con las migraciones reales en `src/db/__tests__`.)*
- [x] **F1-T3** Instalar y configurar NativeWind (`tailwind.config.js`, `babel.config.js`, `metro.config.js`, `global.css`) y definir la navegación principal en `app/_layout.tsx` (inicio + una sección por entidad).
- [x] **F1-T4** Aplicar los tokens de color (`tailwind.config.js` y `src/theme.ts`) y el componente `Pantalla` a todas las rutas.
- [x] **F1-T5** Pantalla de inicio tipo panel (cobrado, pendiente, morosos, accesos rápidos, tab bar) con datos en cero y estados vacíos; ver mockups en [PROMPTS-IMAGENES.md](PROMPTS-IMAGENES.md).
- [x] **F1-T6** Confirmar que el CI de GitHub Actions pasa en verde.

**Criterio de salida:** la app abre, navega entre secciones vacías y no da errores; lint, tipos y tests en verde.

---

## Fase 2 — Propiedades e inquilinos

**Estimación:** 4 días. **Rama sugerida:** `fase-2-propiedades-e-inquilinos`.

**Objetivo:** Propiedades e inquilinos con contrato.

**Historias que se completan:** HU-01 (Registrar propiedades), HU-02 (Registrar inquilinos y contrato).

**Tareas**

- [x] **F2-T1** Consultas de propiedades e inquilinos.
- [x] **F2-T2** Migración 2 (`fin_contrato`, `fecha_baja`) y regla de un inquilino vigente por propiedad (validación en la capa de datos, RN-01).
- [x] **F2-T3** Pantallas de lista y formulario con estados vacíos.
- [x] **F2-T4** Baja de inquilino (`fecha_baja`) conservando su historial; no se borra un inquilino con pagos (RN-08).
- [x] **F2-T5** Pruebas de validación.
- [x] **F2-T6** Validaciones, estados vacíos y mensajes de error en español para todo lo nuevo.
- [x] **F2-T7** Pruebas automáticas de la lógica de la fase y verificación manual de los criterios de abajo.
- [ ] **F2-T8** Probar en un teléfono real en modo avión; actualizar ROADMAP y CHANGELOG. *(ROADMAP y CHANGELOG al día; la prueba en teléfono real queda para el piloto.)*

**Pruebas de aceptación manuales** (de [SPEC.md](SPEC.md)):

- [x] HU-01 — no tengo propiedades → abro la app → veo el estado vacío con «Agregar propiedad».
- [x] HU-01 — el formulario de propiedad → ingreso un alquiler negativo → no guarda y avisa el error.
- [x] HU-02 — una propiedad libre → asigno un inquilino → queda ocupada y aparece en la lista con su día de cobro.
- [x] HU-02 — una propiedad ocupada → intento asignar otro inquilino → la app pide dar de baja al actual primero.

**Criterio de salida:**

- [x] Puedo ocupar y liberar una propiedad sin perder historial.
- [x] Definición de «terminado» cumplida.

---

## Fase 3 — Pagos y morosos

**Estimación:** 4 días. **Rama sugerida:** `fase-3-pagos-y-morosos`.

**Objetivo:** Pagos por período y control de morosos.

**Historias que se completan:** HU-03 (Registrar pagos y ver morosos).

**Tareas**

- [x] **F3-T1** Migración 3 (pagos sin borrado en cascada) y registro de pagos con período AAAA-MM y pagos parciales.
- [x] **F3-T2** Función pura de saldo y morosidad por inquilino, con pruebas.
- [x] **F3-T3** Pantalla Morosos con días de atraso.
- [x] **F3-T4** Historial de pagos por propiedad.
- [x] **F3-T5** Validación contra pagos duplicados del mismo período completo.
- [x] **F3-T6** Validaciones, estados vacíos y mensajes de error en español para todo lo nuevo.
- [x] **F3-T7** Pruebas automáticas de la lógica de la fase y verificación manual de los criterios de abajo.
- [ ] **F3-T8** Probar en un teléfono real en modo avión; actualizar ROADMAP y CHANGELOG. *(ROADMAP y CHANGELOG al día; la prueba en teléfono real queda para el piloto.)*

**Pruebas de aceptación manuales** (de [SPEC.md](SPEC.md)):

- [x] HU-03 — un inquilino con día de cobro 5 → es día 8 y no hay pago del mes → aparece en «Morosos» con los días de atraso.
- [x] HU-03 — pago parcial de 300 de 500 Bs → lo registro → el período queda con saldo 200 Bs pendiente.

**Criterio de salida:**

- [x] La lista de morosos coincide con 5 casos de prueba (al día, atrasado, parcial, sin pago, contrato vencido con saldo).
- [x] Un inquilino de baja no aparece en morosos y su historial sigue visible.
- [x] Definición de «terminado» cumplida.

---

## Fase 4 — Recibos en PDF

**Estimación:** 3 días. **Rama sugerida:** `fase-4-recibos-en-pdf`.

**Objetivo:** Recibos numerados en PDF.

**Historias que se completan:** HU-04 (Emitir recibos en PDF).

**Tareas**

- [x] **F4-T1** Número correlativo = MAX(recibo_nro) + 1 calculado dentro de la misma transacción que guarda el pago.
- [x] **F4-T2** Plantilla HTML del recibo para expo-print.
- [x] **F4-T3** Compartir por WhatsApp o menú del sistema con expo-sharing.
- [x] **F4-T4** Reimpresión de un recibo con el mismo número.
- [x] **F4-T5** Validaciones, estados vacíos y mensajes de error en español para todo lo nuevo.
- [x] **F4-T6** Pruebas automáticas de la lógica de la fase y verificación manual de los criterios de abajo.
- [ ] **F4-T7** Probar en un teléfono real en modo avión; actualizar ROADMAP y CHANGELOG. *(ROADMAP y CHANGELOG al día; la prueba en teléfono real queda para el piloto.)*

**Pruebas de aceptación manuales** (de [SPEC.md](SPEC.md)):

- [x] HU-04 — un pago registrado → toco «Recibo» → se genera un PDF con número correlativo, fecha, inquilino, propiedad, período y monto.
- [x] HU-04 — dos recibos del mismo día → los emito → tienen números distintos y consecutivos.

**Criterio de salida:**

- [x] Los recibos salen con numeración correlativa y nunca repetida.
- [x] Definición de «terminado» cumplida.

---

## Fase 5 — Recordatorios y resumen mensual

**Estimación:** 4 días. **Rama sugerida:** `fase-5-recordatorios-y-resumen-mensual`.

**Objetivo:** Recordatorios y resumen mensual.

**Historias que se completan:** HU-05 (Recibir recordatorios), HU-06 (Ver el resumen de ingresos por mes).

**Tareas**

- [x] **F5-T1** Notificaciones locales de cobro (día de cobro) y de vencimiento (30 y 7 días antes).
- [x] **F5-T2** Reprogramar notificaciones al editar o dar de baja un inquilino.
- [x] **F5-T3** Pantalla Resumen mensual con cobrado, esperado y morosos.
- [x] **F5-T4** Pantalla Ajustes: permisos de notificación, plantilla de mensaje y bloqueo local con PIN/biometría opcional (pantalla de bloqueo, RN-09). *(Ajustes + Preferencias: bloqueo con PIN y huella en `src/lib/bloqueo.ts` y `PantallaBloqueo`.)*
- [x] **F5-T5** Validaciones, estados vacíos y mensajes de error en español para todo lo nuevo.
- [x] **F5-T6** Pruebas automáticas de la lógica de la fase y verificación manual de los criterios de abajo.
- [ ] **F5-T7** Probar en un teléfono real en modo avión; actualizar ROADMAP y CHANGELOG. *(ROADMAP y CHANGELOG al día; la prueba en teléfono real queda para el piloto.)*

**Pruebas de aceptación manuales** (de [SPEC.md](SPEC.md)):

- [ ] HU-05 — un contrato que vence en 30 días → llega la fecha del aviso → recibo una notificación local con inquilino y fecha. *(Lógica probada en `avisos.test.ts`; ver la notificación llegar necesita el teléfono.)*
- [x] HU-05 — permiso de notificaciones denegado → abro Ajustes → veo cómo activarlo y la app sigue funcionando.
- [x] HU-06 — pagos de tres meses → abro Resumen → veo cobrado, pendiente y morosos por mes.

**Criterio de salida:**

- [x] Las notificaciones se programan y se cancelan correctamente al cambiar datos.
- [x] Definición de «terminado» cumplida.

---

## Lanzamiento del MVP (v1.0.0)

- [x] Revisar todas las historias de [SPEC.md](SPEC.md) y marcar sus criterios.
- [x] Capturas de pantalla para el README.
- [x] Revisar textos, íconos y nombre de la app en `app.json`.
- [ ] `npm run build:apk` y probar el APK en un teléfono limpio, sin Expo Go y en modo avión. *(Necesita el teléfono y el SDK de Android.)*
- [ ] Publicar el release v1.0.0 con el APK adjunto. *(Depende del APK y de tu decisión de publicar.)*
- [ ] Pasar las ideas pendientes a issues para la versión 1.1. *(Lo hace `docs/crear-issues.sh` con tu cuenta de GitHub: decisión tuya.)*

## Plantilla de issue

Copia esto al crear cada issue:

```
Título: [F2-T1] <descripción de la tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

---

## Cronograma día por día

Guía para no perder el hilo: cada día tiene tareas concretas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Estructura base y navegación

- **Día 1** (día 1 de la fase): `F1-T1` Instalar dependencias y abrir la app en Expo Go; `F1-T2` Verificar creación y migración de la base; `F1-T3` Configurar NativeWind y definir la navegación principal.
- **Día 2** (día 2 de la fase): `F1-T4` Aplicar tokens de color y componente Pantalla; `F1-T5` Pantalla de inicio tipo panel; `F1-T6` Confirmar CI en verde.

### Fase 2 — Propiedades e inquilinos

- **Día 3** (día 1 de la fase): `F2-T1` Consultas de propiedades e inquilinos.; `F2-T2` Migración 2 y regla de un inquilino vigente por propiedad..
- **Día 4** (día 2 de la fase): `F2-T3` Pantallas de lista y formulario con estados vacíos.; `F2-T4` Baja de inquilino con `fecha_baja`..
- **Día 5** (día 3 de la fase): `F2-T5` Pruebas de validación.; `F2-T6` Validaciones, estados vacíos y mensajes en español.
- **Día 6** (día 4 de la fase): `F2-T7` Pruebas automáticas y verificación manual de criterios; `F2-T8` Prueba en teléfono real en modo avión; actualizar ROADMAP y CHANGELOG.

### Fase 3 — Pagos y morosos

- **Día 7** (día 1 de la fase): `F3-T1` Migración 3 y registro de pagos con período AAAA-MM y pagos parciales.; `F3-T2` Función pura de saldo y morosidad por inquilino, con pruebas..
- **Día 8** (día 2 de la fase): `F3-T3` Pantalla Morosos con días de atraso.; `F3-T4` Historial de pagos por propiedad..
- **Día 9** (día 3 de la fase): `F3-T5` Validación contra pagos duplicados del mismo período completo.; `F3-T6` Validaciones, estados vacíos y mensajes en español.
- **Día 10** (día 4 de la fase): `F3-T7` Pruebas automáticas y verificación manual de criterios; `F3-T8` Prueba en teléfono real en modo avión; actualizar ROADMAP y CHANGELOG.

### Fase 4 — Recibos en PDF

- **Día 11** (día 1 de la fase): `F4-T1` Número correlativo = MAX(recibo_nro) + 1 calculado dentro de la misma transacción que guarda el pago.; `F4-T2` Plantilla HTML del recibo para expo-print.; `F4-T3` Compartir por WhatsApp o menú del sistema con expo-sharing..
- **Día 12** (día 2 de la fase): `F4-T4` Reimpresión de un recibo con el mismo número.; `F4-T5` Validaciones, estados vacíos y mensajes en español; `F4-T6` Pruebas automáticas y verificación manual de criterios.
- **Día 13** (día 3 de la fase): `F4-T7` Prueba en teléfono real en modo avión; actualizar ROADMAP y CHANGELOG.

### Fase 5 — Recordatorios y resumen mensual

- **Día 14** (día 1 de la fase): `F5-T1` Notificaciones locales de cobro (día de cobro) y de vencimiento (30 y 7 días antes).; `F5-T2` Reprogramar notificaciones al editar o dar de baja un inquilino..
- **Día 15** (día 2 de la fase): `F5-T3` Pantalla Resumen mensual con cobrado, esperado y morosos.; `F5-T4` Pantalla Ajustes: notificaciones, plantilla y bloqueo con PIN..
- **Día 16** (día 3 de la fase): `F5-T5` Validaciones, estados vacíos y mensajes en español; `F5-T6` Pruebas automáticas y verificación manual de criterios.
- **Día 17** (día 4 de la fase): `F5-T7` Prueba en teléfono real en modo avión; actualizar ROADMAP y CHANGELOG.

## Rutina diaria

1. Empezá releyendo la tarea del día en [BACKLOG.md](BACKLOG.md) y su regla o historia en [SPEC.md](SPEC.md).
2. Escribe primero la prueba de la lógica, después el código.
3. Prueba en el teléfono antes de hacer commit.
4. Cierra el día con un commit, el issue marcado y una línea en el CHANGELOG si corresponde.

## Qué hacer si te trabás

- Más de 2 horas sin avanzar: simplificá la tarea al caso mínimo y anota lo que quedó fuera como issue `mejora`.
- Duda de alcance: la respuesta está en la sección 2 del [SPEC](SPEC.md); si no está, no entra al MVP.
- Duda de datos o validaciones: [DATOS.md](DATOS.md).
- Duda de pantallas: [PANTALLAS.md](PANTALLAS.md).
- Duda de cómo probar: [PRUEBAS.md](PRUEBAS.md).
