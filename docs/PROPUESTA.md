# Propuesta comercial (idea para la v2) — AlquiLibre

> Documento heredado del remoto. Describe una dirección futura (contrato con garantía y acta con fotos). **No es el alcance de la v1.0.0**: ese está en [SPEC.md](SPEC.md).
>
> **Estado (23/12/2026):** RP-01 (= RN-01), RP-02 (baja con garantía, RN-11), RP-03 (acta firmada inmutable, RN-12), RP-04 (un período completo una sola vez, RN-02) y RP-05 (pago parcial deja saldo en mora, RN-03/04) están hechas, con las pantallas de las cinco historias (fichas, contrato y aviso de fin, acta por ambiente, cobros del mes y mora con WhatsApp). El modelo usa las tablas existentes (`propiedades`, `inquilinos`, `pagos`) más `actas` y `acta_fotos` en vez de `contratos` y `cargos`. Las entrevistas y el piloto con clientes quedan para ti.

## 1. Resumen
**Propuesta de valor:** Contrato, garantía, acta de entrega con fotos y cobranza en un solo historial.

**Cliente objetivo:** Propietarios y administradores. **Usuario principal:** propietario o administrador.

**Problema (por validar):** hoy no pueden tener todo ordenado; ni saber qué se pactó; ni probar el estado del inmueble, o lo hacen a mano.

## 2. Alcance
### Incluido
- Inmuebles e inquilinos
- Contrato y garantía
- Acta con fotos
- Cobro mensual y recibos
- Avisos de mora

### Fuera de la 1.0
- Facturación fiscal.
- Cobros dentro de la app.
- Publicación en App Store.

## 3. Reglas de negocio
- **RP-01** Un inmueble no tiene dos contratos vigentes.
- **RP-02** Cerrar exige registrar qué pasó con la garantía.
- **RP-03** Un acta firmada no se modifica.
- **RP-04** No se crea dos veces el cargo del mismo mes.
- **RP-05** Un pago parcial mantiene el saldo en mora.

## 4. Historias de usuario y criterios de aceptación

### HU-01 — Inmuebles e inquilinos
**Como** propietario o administrador **quiero** inmuebles e inquilinos **para** tener todo ordenado.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando asigno un inquilino a un inmueble, entonces veo ocupante actual e historial.
- [ ] Caso borde: Un inmueble no tiene dos contratos vigentes.

### HU-02 — Contrato y garantía
**Como** propietario o administrador **quiero** contrato y garantía **para** saber qué se pactó.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando cargo vigencia, monto y garantía, entonces veo estado y vencimiento.
- [ ] Caso borde: Cerrar exige registrar qué pasó con la garantía.

### HU-03 — Acta con fotos
**Como** propietario o administrador **quiero** acta con fotos **para** probar el estado del inmueble.

**Fase:** 2 — Núcleo de la propuesta. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando tomo fotos al entregar y devolver, entonces se comparan lado a lado.
- [ ] Caso borde: Un acta firmada no se modifica.

### HU-04 — Cobro mensual y recibos
**Como** propietario o administrador **quiero** cobro mensual y recibos **para** cobrar con respaldo.

**Fase:** 3 — Diferenciador. **Estimación:** 3 días.

- [ ] Dado que uso la app, cuando registro el pago del mes, entonces genero el recibo en PDF.
- [ ] Caso borde: No se crea dos veces el cargo del mismo mes.

### HU-05 — Avisos de mora
**Como** propietario o administrador **quiero** avisos de mora **para** actuar a tiempo.

**Fase:** 3 — Diferenciador. **Estimación:** 2 días.

- [ ] Dado que uso la app, cuando pasa el día de pago, entonces el alquiler aparece en mora.
- [ ] Caso borde: Un pago parcial mantiene el saldo en mora.

## 5. Pantallas
| Historia | Pantalla |
|---|---|
| HU-01 | Fichas y ocupación |
| HU-02 | Contrato y aviso de fin |
| HU-03 | Acta por ambiente |
| HU-04 | Cobros del mes |
| HU-05 | Lista de mora con WhatsApp |

## 6. Datos sugeridos
Se agregan como migraciones nuevas sobre `src/db/schema.ts`; revisa las tablas existentes antes de crear otra con el mismo nombre.

| Historia | Tablas y campos |
|---|---|
| HU-01 | `inmuebles(nombre, direccion), inquilinos(nombre, telefono)` |
| HU-02 | `contratos(inmueble_id, inquilino_id, desde, hasta, monto, garantia)` |
| HU-03 | `actas(contrato_id, tipo), acta_fotos(acta_id, uri, ambiente)` |
| HU-04 | `cargos(contrato_id, mes, monto), pagos(cargo_id, monto)` |
| HU-05 | `contratos(dia_pago, aviso_id)` |

## 7. Requisitos no funcionales
- Uso sin conexión en todo lo que no dependa de un servidor.
- Textos en español y montos en bolivianos.
- Acciones destructivas con confirmación.
- Listas fluidas con al menos 1.000 registros.

## 8. Servidor
Ninguna función planificada lo requiere.

## 9. Privacidad
Guardar solo los datos necesarios, pedir consentimiento antes de usar datos de terceros y permitir borrarlos.

## 10. Riesgos
| Riesgo | Mitigación |
|---|---|
| La función no resuelve un problema real | Entrevistar a 5 clientes antes de la fase 2 |
| El cliente no quiere cargar datos a mano | Medir el tiempo de carga en el piloto y simplificar formularios |
| Se pierden los datos si se daña el teléfono | Respaldo y restauración antes del piloto |
| Un permiso denegado bloquea el uso | Toda función con cámara o ubicación tiene alternativa manual |

## 11. Criterios para lanzar
- [x] Todas las historias aceptadas.
- [x] Respaldo y restauración probados (incluye actas firmadas).
- [ ] Piloto de dos semanas sin errores que impidan trabajar. *(Necesita clientes reales: decisión tuya.)*
