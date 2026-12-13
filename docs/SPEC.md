# Especificación — AlquiLibre

> Documento vivo. Si una decisión cambia, se actualiza acá primero y después en el código.

## 1. Resumen

**Propuesta de valor:** Contrato, garantía, acta de entrega con fotos y cobranza en un solo historial.

**Cliente objetivo:** Propietarios y administradores. **Usuario principal:** propietario o administrador.

**Problema (por validar con entrevistas):** hoy se resuelve con cuaderno, planillas o mensajes sueltos, y cuesta:
- Tener todo ordenado.
- Saber qué se pactó.
- Probar el estado del inmueble.
- Cobrar con respaldo.
- Actuar a tiempo.

**Métricas de éxito**
- Cargar un registro nuevo en menos de 1 minuto.
- Encontrar un registro existente en menos de 10 segundos.
- Al menos un cliente del piloto acepta pagar después de dos semanas de uso.

## 2. Alcance

### Ya programado
- Lista principal: ver registros y abrir uno.
- Alta: cargar un registro nuevo con validación.
- Detalle: ver el registro, sus movimientos y el total.

### Incluido en la 1.0
- Editar y borrar registros.
- Inmuebles e inquilinos.
- Contrato y garantía.
- Acta con fotos.
- Cobro mensual y recibos.
- Avisos de mora.
- Respaldo y restauración de la base.

### Fuera de la 1.0
- Facturación fiscal.
- Cobros o pagos en línea dentro de la app.
- Publicación en App Store.
- Varios negocios en una misma instalación.

## 3. Reglas de negocio

### Generales
- **RB-01** Ningún registro se guarda sin sus campos obligatorios.
- **RB-02** Los montos son números mayores o iguales a cero, en bolivianos.
- **RB-03** Las fechas se guardan en formato ISO y se muestran en formato local.
- **RB-04** Toda acción que borra o anula pide confirmación.
- **RB-05** Los totales y saldos se calculan desde los movimientos; no se escriben a mano.

### De la propuesta
- **RP-01** Un inmueble no tiene dos contratos vigentes.
- **RP-02** Cerrar exige registrar qué pasó con la garantía.
- **RP-03** Un acta firmada no se modifica.
- **RP-04** No se crea dos veces el cargo del mismo mes.
- **RP-05** Un pago parcial mantiene el saldo en mora.

## 4. Historias de usuario y criterios de aceptación

Formato: **Dado** un contexto, **Cuando** el usuario hace algo, **Entonces** pasa algo verificable.

### HU-01 — Inmuebles e inquilinos

**Como** propietario o administrador **quiero** inmuebles e inquilinos **para** tener todo ordenado.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando asigno un inquilino a un inmueble, entonces veo ocupante actual e historial.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-01, entonces la app lo impide o lo avisa: «Un inmueble no tiene dos contratos vigentes».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-02 — Contrato y garantía

**Como** propietario o administrador **quiero** contrato y garantía **para** saber qué se pactó.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando cargo vigencia, monto y garantía, entonces veo estado y vencimiento.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-02, entonces la app lo impide o lo avisa: «Cerrar exige registrar qué pasó con la garantía».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-03 — Acta con fotos

**Como** propietario o administrador **quiero** acta con fotos **para** probar el estado del inmueble.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando tomo fotos al entregar y devolver, entonces se comparan lado a lado.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-03, entonces la app lo impide o lo avisa: «Un acta firmada no se modifica».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-04 — Cobro mensual y recibos

**Como** propietario o administrador **quiero** cobro mensual y recibos **para** cobrar con respaldo.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando registro el pago del mes, entonces genero el recibo en PDF.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-04, entonces la app lo impide o lo avisa: «No se crea dos veces el cargo del mismo mes».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

### HU-05 — Avisos de mora

**Como** propietario o administrador **quiero** avisos de mora **para** actuar a tiempo.

**Fase:** ver [PLANNING.md](PLANNING.md). **Funciona sin conexión.**

- [ ] **Flujo principal:** Dado que la app tiene datos cargados, cuando pasa el día de pago, entonces el alquiler aparece en mora.
- [ ] **Caso borde:** Dado el mismo contexto, cuando se intenta lo contrario de la regla RP-05, entonces la app lo impide o lo avisa: «Un pago parcial mantiene el saldo en mora».
- [ ] **Persistencia:** Dado que terminé la acción, cuando cierro y abro la app, entonces el resultado sigue ahí.
- [ ] **Validación:** Dado un dato obligatorio vacío, cuando intento guardar, entonces veo qué falta y no se guarda nada.

## 5. Pantallas y navegación
- `app/index.tsx` — Lista principal.
- `app/nuevo.tsx` — Alta.
- `app/detalle/[id].tsx` — Detalle.
- HU-01: Fichas y ocupación.
- HU-02: Contrato y aviso de fin.
- HU-03: Acta por ambiente.
- HU-04: Cobros del mes.
- HU-05: Lista de mora con WhatsApp.

Detalle en [PANTALLAS.md](PANTALLAS.md).

## 6. Modelo de datos
Tablas actuales: `propiedades`, `inquilinos`, `pagos`. Cambios previstos y SQL en [DATOS.md](DATOS.md).

## 7. Casos borde a contemplar
- Base vacía en el primer uso.
- Nombres repetidos, textos muy largos y caracteres especiales.
- Permiso de cámara, ubicación o avisos denegado.
- La app se cierra en medio de un guardado.
- Cambio de fecha o zona horaria del teléfono.
- Un inmueble no tiene dos contratos vigentes.
- Cerrar exige registrar qué pasó con la garantía.
- Un acta firmada no se modifica.
- No se crea dos veces el cargo del mismo mes.
- Un pago parcial mantiene el saldo en mora.

## 8. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español.
- Listas fluidas con 1.000 registros.
- Botones táctiles de al menos 44 puntos y buen contraste.
- Datos personales mínimos y borrables.

### Capacidades que usa
| Módulo | Para qué |
|---|---|
| expo-sqlite | Datos locales |
| expo-print | Generar PDF |
| expo-sharing | Compartir archivos |
| expo-camera | Fotos y lectura de códigos |
| expo-notifications | Avisos locales |
| Linking | Abrir WhatsApp con mensaje |

## 9. Riesgos y mitigaciones
| Riesgo | Mitigación |
|---|---|
| El problema no es lo bastante importante | Entrevistar antes de construir |
| Cargar datos a mano cansa | Medir el tiempo de carga en el piloto |
| Se pierde o daña el teléfono | Respaldo y restauración |
| Permiso denegado | Alternativa manual en cada función |

## 10. Criterios para lanzar la 1.0.0
- [ ] Todas las historias aceptadas.
- [ ] `npx tsc --noEmit` y `npm test` sin errores.
- [ ] APK probado en un teléfono limpio y en modo avión.
- [ ] Respaldo y restauración probados.
- [ ] Piloto de dos semanas sin errores que impidan trabajar.

## 11. Glosario
- **propiedades**: tabla con nombre, direccion, monto mensual.
- **inquilinos**: tabla con propiedad id, nombre, telefono, dia cobro, fecha ingreso, garantia.
- **pagos**: tabla con inquilino id, periodo, monto, fecha, recibo nro.

## 12. Mensajes estándar
| Situación | Mensaje |
|---|---|
| Guardado | Guardado correctamente. |
| Error al guardar | No se pudo guardar. Intentá de nuevo. |
| Campo vacío | Completá este campo. |
| Lista vacía | Todavía no hay registros. |
| Confirmar borrado | ¿Seguro que querés borrarlo? Esta acción no se puede deshacer. |
| RP-01 | Un inmueble no tiene dos contratos vigentes. |
| RP-02 | Cerrar exige registrar qué pasó con la garantía. |
| RP-03 | Un acta firmada no se modifica. |
| RP-04 | No se crea dos veces el cargo del mismo mes. |
| RP-05 | Un pago parcial mantiene el saldo en mora. |

## 13. Trazabilidad
| Historia | Regla | Pantalla | Datos |
|---|---|---|---|
| HU-01 | RP-01 | Fichas y ocupación | inmuebles(nombre, direccion), inquilinos(nombre, telefono) |
| HU-02 | RP-02 | Contrato y aviso de fin | contratos(inmueble_id, inquilino_id, desde, hasta, monto, garantia) |
| HU-03 | RP-03 | Acta por ambiente | actas(contrato_id, tipo), acta_fotos(acta_id, uri, ambiente) |
| HU-04 | RP-04 | Cobros del mes | cargos(contrato_id, mes, monto), pagos(cargo_id, monto) |
| HU-05 | RP-05 | Lista de mora con WhatsApp | contratos(dia_pago, aviso_id) |

## 14. Documentos relacionados
[PROPUESTA.md](PROPUESTA.md) · [PLANNING.md](PLANNING.md) · [ROADMAP.md](ROADMAP.md) · [BACKLOG.md](BACKLOG.md) · [DATOS.md](DATOS.md) · [PANTALLAS.md](PANTALLAS.md) · [PRUEBAS.md](PRUEBAS.md) · [ARQUITECTURA.md](ARQUITECTURA.md)
