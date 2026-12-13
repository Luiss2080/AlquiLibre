# Plan de desarrollo — AlquiLibre

Guía para construir la propuesta **fase por fase**. Complementa a [ROADMAP.md](ROADMAP.md) (qué y cuándo), [PROPUESTA.md](PROPUESTA.md) (qué debe hacer la app) y [BACKLOG.md](BACKLOG.md) (issues).

> Contrato, garantía, acta de entrega con fotos y cobranza en un solo historial.

La base ya está programada: proyecto Expo, SQLite, lista, alta, detalle y formularios (ver [ESTADO.md](ESTADO.md)). Falta probarla en un teléfono.

## Forma de trabajo

1. **Una fase por rama:** `git checkout -b fase-N-nombre`.
2. **Un issue por tarea** (usá los títulos de abajo) y un milestone por fase.
3. **Commits chicos** con prefijo: `feat:`, `fix:`, `test:`, `docs:`, `chore:`.
4. **Pull request al cerrar la fase** con los criterios de salida marcados.
5. **Primero la lógica pura y sus pruebas** (en `src/lib/`), después la pantalla.
6. **Probá en el teléfono** al terminar cada tarea de pantalla.

### Definición de «terminado»
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] Funciona en modo avión todo lo que no dependa de un servidor.
- [ ] Estados vacíos, de carga y de error resueltos, con textos en español.
- [ ] Los datos persisten al reiniciar la app.
- [ ] La regla de negocio tiene prueba o verificación manual anotada.
- [ ] CHANGELOG actualizado.

## Calendario sugerido

| Fase | Nombre | Días | Acumulado | Tareas |
|---|---|---|---|---|
| 1 | Completar la base | 4 | 4 | 7 |
| 2 | Núcleo de la propuesta | 9 | 13 | 15 |
| 3 | Diferenciador | 5 | 18 | 10 |
| 4 | Piloto y lanzamiento | 12 | 30 | 8 |

Total: **30 días**. Si una fase se pasa del doble, recortá alcance dentro de la fase en lugar de saltar a la siguiente.

---

## Fase 1 — Completar la base

**Estimación:** 4 días. **Rama sugerida:** `fase-1-completar-la-base`.

**Objetivo:** Dejar lo ya programado verificado en un teléfono y permitir corregir errores de carga.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F1-T1** Instalar dependencias (npm install) y abrir la app en Expo Go (1 h)
- [ ] **F1-T2** Probar alta, lista y detalle en modo avión y anotar fallas (2 h)
- [ ] **F1-T3** Revisar que la base se cree y migre sola en una instalación limpia (3 h)
- [ ] **F1-T4** Editar registros reutilizando el formulario, con validación (7 h)
- [ ] **F1-T5** Borrar registros con confirmación y borrado de sus datos relacionados (5 h)
- [ ] **F1-T6** Pruebas de las funciones de edición y borrado (4 h)
- [ ] **F1-T7** Actualizar ESTADO.md y CHANGELOG (2 h)

**Criterio de salida**
- [ ] Creo, edito, borro y consulto en modo avión sin errores.
- [ ] Los datos siguen ahí al reiniciar la app.
- [ ] Definición de «terminado» cumplida.

---

## Fase 2 — Núcleo de la propuesta

**Estimación:** 9 días. **Rama sugerida:** `fase-2-nucleo-de-la-propuesta`.

**Objetivo:** Construir lo que el cliente usa cada semana.

**Historias que se completan:** HU-01 (Inmuebles e inquilinos), HU-02 (Contrato y garantía), HU-03 (Acta con fotos).

### HU-01 — Inmuebles e inquilinos

**Como** propietario o administrador **quiero** inmuebles e inquilinos **para** tener todo ordenado.

- **Datos sugeridos:** `inmuebles(nombre, direccion), inquilinos(nombre, telefono)`
- **Pantalla:** Fichas y ocupación
- **Caso borde:** Un inmueble no tiene dos contratos vigentes

**Tareas**
- [ ] **F2-T1** Datos (inmuebles(nombre, direccion), inquilinos(nombre, telefono)) con migración y consultas (3.5 h)
- [ ] **F2-T2** Reglas en src/lib/ con pruebas, incluido el caso «Un inmueble no tiene dos contratos vigentes» (4.5 h)
- [ ] **F2-T3** Pantalla (Fichas y ocupación) (6.5 h)
- [ ] **F2-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T5** Verificación manual de HU-01 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando asigno un inquilino a un inmueble, entonces veo ocupante actual e historial.
- [ ] Caso borde: Un inmueble no tiene dos contratos vigentes.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-02 — Contrato y garantía

**Como** propietario o administrador **quiero** contrato y garantía **para** saber qué se pactó.

- **Datos sugeridos:** `contratos(inmueble_id, inquilino_id, desde, hasta, monto, garantia)`
- **Pantalla:** Contrato y aviso de fin
- **Caso borde:** Cerrar exige registrar qué pasó con la garantía

**Tareas**
- [ ] **F2-T6** Datos (contratos(inmueble_id, inquilino_id, desde, hasta, monto, garantia)) con migración y consultas (3.5 h)
- [ ] **F2-T7** Reglas en src/lib/ con pruebas, incluido el caso «Cerrar exige registrar qué pasó con la garantía» (4.5 h)
- [ ] **F2-T8** Pantalla (Contrato y aviso de fin) (6.5 h)
- [ ] **F2-T9** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T10** Verificación manual de HU-02 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando cargo vigencia, monto y garantía, entonces veo estado y vencimiento.
- [ ] Caso borde: Cerrar exige registrar qué pasó con la garantía.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-03 — Acta con fotos

**Como** propietario o administrador **quiero** acta con fotos **para** probar el estado del inmueble.

- **Datos sugeridos:** `actas(contrato_id, tipo), acta_fotos(acta_id, uri, ambiente)`
- **Pantalla:** Acta por ambiente
- **Caso borde:** Un acta firmada no se modifica

**Tareas**
- [ ] **F2-T11** Datos (actas(contrato_id, tipo), acta_fotos(acta_id, uri, ambiente)) con migración y consultas (3.5 h)
- [ ] **F2-T12** Reglas en src/lib/ con pruebas, incluido el caso «Un acta firmada no se modifica» (4.5 h)
- [ ] **F2-T13** Pantalla (Acta por ambiente) (6.5 h)
- [ ] **F2-T14** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F2-T15** Verificación manual de HU-03 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando tomo fotos al entregar y devolver, entonces se comparan lado a lado.
- [ ] Caso borde: Un acta firmada no se modifica.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-01: veo ocupante actual e historial.
- [ ] HU-02: veo estado y vencimiento.
- [ ] HU-03: se comparan lado a lado.
- [ ] Definición de «terminado» cumplida.

---

## Fase 3 — Diferenciador

**Estimación:** 5 días. **Rama sugerida:** `fase-3-diferenciador`.

**Objetivo:** Construir lo que justifica pagar por la app.

**Historias que se completan:** HU-04 (Cobro mensual y recibos), HU-05 (Avisos de mora).

### HU-04 — Cobro mensual y recibos

**Como** propietario o administrador **quiero** cobro mensual y recibos **para** cobrar con respaldo.

- **Datos sugeridos:** `cargos(contrato_id, mes, monto), pagos(cargo_id, monto)`
- **Pantalla:** Cobros del mes
- **Caso borde:** No se crea dos veces el cargo del mismo mes

**Tareas**
- [ ] **F3-T1** Datos (cargos(contrato_id, mes, monto), pagos(cargo_id, monto)) con migración y consultas (3.5 h)
- [ ] **F3-T2** Reglas en src/lib/ con pruebas, incluido el caso «No se crea dos veces el cargo del mismo mes» (4.5 h)
- [ ] **F3-T3** Pantalla (Cobros del mes) (6.5 h)
- [ ] **F3-T4** Estados vacíos, carga y errores con mensajes en español (2 h)
- [ ] **F3-T5** Verificación manual de HU-04 en un teléfono y CHANGELOG (2 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando registro el pago del mes, entonces genero el recibo en PDF.
- [ ] Caso borde: No se crea dos veces el cargo del mismo mes.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

### HU-05 — Avisos de mora

**Como** propietario o administrador **quiero** avisos de mora **para** actuar a tiempo.

- **Datos sugeridos:** `contratos(dia_pago, aviso_id)`
- **Pantalla:** Lista de mora con WhatsApp
- **Caso borde:** Un pago parcial mantiene el saldo en mora

**Tareas**
- [ ] **F3-T6** Datos (contratos(dia_pago, aviso_id)) con migración y consultas (2.5 h)
- [ ] **F3-T7** Reglas en src/lib/ con pruebas, incluido el caso «Un pago parcial mantiene el saldo en mora» (3 h)
- [ ] **F3-T8** Pantalla (Lista de mora con WhatsApp) (4 h)
- [ ] **F3-T9** Estados vacíos, carga y errores con mensajes en español (1 h)
- [ ] **F3-T10** Verificación manual de HU-05 en un teléfono y CHANGELOG (1 h)

**Pruebas de aceptación manuales**
- [ ] Dado que uso la app, cuando pasa el día de pago, entonces el alquiler aparece en mora.
- [ ] Caso borde: Un pago parcial mantiene el saldo en mora.
- [ ] Cierro y vuelvo a abrir la app: lo registrado sigue ahí.

**Criterio de salida**
- [ ] HU-04: genero el recibo en PDF.
- [ ] HU-05: el alquiler aparece en mora.
- [ ] Definición de «terminado» cumplida.

---

## Fase 4 — Piloto y lanzamiento

**Estimación:** 12 días. **Rama sugerida:** `fase-4-piloto-y-lanzamiento`.

**Objetivo:** Validar con clientes reales y publicar la versión 1.0.0.

**Historias que se completan:** ninguna (preparación y entrega).

**Tareas**
- [ ] **F4-T1** Preparar datos de ejemplo y guía de uso de una página (4 h)
- [ ] **F4-T2** Respaldo y restauración de la base antes de entregar la app a un cliente (8 h)
- [ ] **F4-T3** Generar el APK (configurar EAS o compilación local) (6 h)
- [ ] **F4-T4** Instalar en 1 a 3 clientes piloto y explicar el uso (8 h)
- [ ] **F4-T5** Seguimiento semanal durante dos semanas y registro de problemas (20 h)
- [ ] **F4-T6** Corregir los errores del piloto (18 h)
- [ ] **F4-T7** Íconos, nombre, textos y capturas para el README (5 h)
- [ ] **F4-T8** Publicar el release v1.0.0 y anotar precio acordado (3 h)

**Criterio de salida**
- [ ] El APK instala y funciona en un teléfono limpio.
- [ ] Al menos un cliente usó la app dos semanas y dijo cuánto pagaría.
- [ ] Definición de «terminado» cumplida.

---

## Lanzamiento (v1.0.0)
- [ ] Revisar todas las historias de [PROPUESTA.md](PROPUESTA.md) y marcar sus criterios.
- [ ] Capturas de pantalla para el README.
- [ ] Revisar textos, íconos y nombre en `app.json`.
- [ ] Probar el APK en un teléfono limpio, sin Expo Go.
- [ ] Publicar el release con el APK.
- [ ] Pasar las ideas pendientes a issues para la versión 1.1.

## Plantilla de issue
```
Título: [F2-T1] <tarea>
Fase: N — <nombre>
Historia: HU-XX
Criterios:
- [ ] ...
Notas técnicas: ...
```

## Cronograma día por día (fases 1 a 3)

Jornadas de 6 horas efectivas. Si un día se atrasa, mové la tarea al siguiente, no la saltees.

### Fase 1 — Completar la base
- **Día 1:** `F1-T1` Instalar dependencias (npm install) y abrir la app en Expo Go (1 h); `F1-T2` Probar alta, lista y detalle en modo avión y anotar fallas (2 h); `F1-T3` Revisar que la base se cree y migre sola en una instalación limpia (3 h).
- **Día 2:** `F1-T4` Editar registros reutilizando el formulario, con validación (6 h).
- **Día 3:** `F1-T4` Editar registros reutilizando el formulario, con validación (1 h); `F1-T5` Borrar registros con confirmación y borrado de sus datos relacionados (5 h).
- **Día 4:** `F1-T6` Pruebas de las funciones de edición y borrado (4 h); `F1-T7` Actualizar ESTADO.md y CHANGELOG (2 h).

### Fase 2 — Núcleo de la propuesta
- **Día 5:** `F2-T1` Inmuebles e inquilinos: datos (inmuebles(nombre, direccion), inquilinos(nombre, telefono)) con migración y consultas (3.5 h); `F2-T2` Inmuebles e inquilinos: reglas en src/lib/ con pruebas, incluido el caso «Un inmueble no tiene dos contratos vigentes» (2.5 h).
- **Día 6:** `F2-T2` Inmuebles e inquilinos: reglas en src/lib/ con pruebas, incluido el caso «Un inmueble no tiene dos contratos vigentes» (2 h); `F2-T3` Inmuebles e inquilinos: pantalla (Fichas y ocupación) (4 h).
- **Día 7:** `F2-T3` Inmuebles e inquilinos: pantalla (Fichas y ocupación) (2.5 h); `F2-T4` Inmuebles e inquilinos: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T5` Inmuebles e inquilinos: verificación manual de HU-01 en un teléfono y CHANGELOG (1.5 h).
- **Día 8:** `F2-T5` Inmuebles e inquilinos: verificación manual de HU-01 en un teléfono y CHANGELOG (0.5 h); `F2-T6` Contrato y garantía: datos (contratos(inmueble_id, inquilino_id, desde, hasta, monto, garantia)) con migración y consultas (3.5 h); `F2-T7` Contrato y garantía: reglas en src/lib/ con pruebas, incluido el caso «Cerrar exige registrar qué pasó con la garantía» (2 h).
- **Día 9:** `F2-T7` Contrato y garantía: reglas en src/lib/ con pruebas, incluido el caso «Cerrar exige registrar qué pasó con la garantía» (2.5 h); `F2-T8` Contrato y garantía: pantalla (Contrato y aviso de fin) (3.5 h).
- **Día 10:** `F2-T8` Contrato y garantía: pantalla (Contrato y aviso de fin) (3 h); `F2-T9` Contrato y garantía: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T10` Contrato y garantía: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h).
- **Día 11:** `F2-T10` Contrato y garantía: verificación manual de HU-02 en un teléfono y CHANGELOG (1 h); `F2-T11` Acta con fotos: datos (actas(contrato_id, tipo), acta_fotos(acta_id, uri, ambiente)) con migración y consultas (3.5 h); `F2-T12` Acta con fotos: reglas en src/lib/ con pruebas, incluido el caso «Un acta firmada no se modifica» (1.5 h).
- **Día 12:** `F2-T12` Acta con fotos: reglas en src/lib/ con pruebas, incluido el caso «Un acta firmada no se modifica» (3 h); `F2-T13` Acta con fotos: pantalla (Acta por ambiente) (3 h).
- **Día 13:** `F2-T13` Acta con fotos: pantalla (Acta por ambiente) (3.5 h); `F2-T14` Acta con fotos: estados vacíos, carga y errores con mensajes en español (2 h); `F2-T15` Acta con fotos: verificación manual de HU-03 en un teléfono y CHANGELOG (0.5 h).
- **Día 14:** `F2-T15` Acta con fotos: verificación manual de HU-03 en un teléfono y CHANGELOG (1.5 h); `F3-T1` Cobro mensual y recibos: datos (cargos(contrato_id, mes, monto), pagos(cargo_id, monto)) con migración y consultas (3.5 h); `F3-T2` Cobro mensual y recibos: reglas en src/lib/ con pruebas, incluido el caso «No se crea dos veces el cargo del mismo mes» (1 h).

### Fase 3 — Diferenciador
- **Día 15:** `F3-T2` Cobro mensual y recibos: reglas en src/lib/ con pruebas, incluido el caso «No se crea dos veces el cargo del mismo mes» (3.5 h); `F3-T3` Cobro mensual y recibos: pantalla (Cobros del mes) (2.5 h).
- **Día 16:** `F3-T3` Cobro mensual y recibos: pantalla (Cobros del mes) (4 h); `F3-T4` Cobro mensual y recibos: estados vacíos, carga y errores con mensajes en español (2 h).
- **Día 17:** `F3-T5` Cobro mensual y recibos: verificación manual de HU-04 en un teléfono y CHANGELOG (2 h); `F3-T6` Avisos de mora: datos (contratos(dia_pago, aviso_id)) con migración y consultas (2.5 h); `F3-T7` Avisos de mora: reglas en src/lib/ con pruebas, incluido el caso «Un pago parcial mantiene el saldo en mora» (1.5 h).
- **Día 18:** `F3-T7` Avisos de mora: reglas en src/lib/ con pruebas, incluido el caso «Un pago parcial mantiene el saldo en mora» (1.5 h); `F3-T8` Avisos de mora: pantalla (Lista de mora con WhatsApp) (4 h); `F3-T9` Avisos de mora: estados vacíos, carga y errores con mensajes en español (0.5 h).
- **Día 19:** `F3-T9` Avisos de mora: estados vacíos, carga y errores con mensajes en español (0.5 h); `F3-T10` Avisos de mora: verificación manual de HU-05 en un teléfono y CHANGELOG (1 h).

### Fase 4 — Piloto y lanzamiento
- **Primeros 3 días:** datos de ejemplo, respaldo y APK.
- **Dos semanas de piloto:** instalar, acompañar una vez por semana y anotar problemas.
- **Últimos días:** corregir, preparar capturas y publicar.

## Rutina diaria
1. Releé la tarea del día en [BACKLOG.md](BACKLOG.md) y su historia en [PROPUESTA.md](PROPUESTA.md).
2. Escribí primero la prueba de la lógica, después el código.
3. Probá en el teléfono antes del commit.
4. Cerrá con un commit, el issue marcado y una línea en el CHANGELOG.

## Qué hacer si te trabás
- Más de 2 horas sin avanzar: reducí al caso mínimo y anotá lo que quedó fuera como issue `mejora`.
- Duda de alcance: [PROPUESTA.md](PROPUESTA.md); si no está, no entra en la 1.0.
- Duda de reglas de la versión base: [SPEC.md](SPEC.md).
