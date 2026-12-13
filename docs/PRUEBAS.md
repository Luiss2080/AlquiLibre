# Plan de pruebas — AlquiLibre

## Estrategia
| Nivel | Qué cubre | Cómo |
|---|---|---|
| Unitarias | Reglas y cálculos de `src/lib/` | `npm test` |
| Tipos | Todo el proyecto | `npx tsc --noEmit` |
| Datos | Migraciones y consultas | Instalación limpia y actualización sobre datos existentes |
| Manuales | Flujos en teléfono | Casos de abajo |
| Piloto | Uso real | Dos semanas con clientes |

Las pruebas unitarias actuales cubren la validación de formularios. Cada regla nueva suma la suya.

## Casos de la base
| ID | Pasos | Resultado esperado |
|---|---|---|
| CB-01 | Instalar y abrir por primera vez | Se crea la base y se ve la lista vacía |
| CB-02 | Guardar con un campo obligatorio vacío | Avisa qué falta y no guarda |
| CB-03 | Crear un registro y reiniciar la app | El registro sigue |
| CB-04 | Repetir CB-03 en modo avión | Funciona igual |
| CB-05 | Abrir el detalle y agregar un movimiento | El total se actualiza |

## Casos de la propuesta

### HU-01 Inmuebles e inquilinos

**Pruebas unitarias sugeridas**
- Caso correcto: veo ocupante actual e historial.
- Caso borde: Un inmueble no tiene dos contratos vigentes.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-01a | Con datos cargados, asigno un inquilino a un inmueble | Veo ocupante actual e historial |
| CP-01b | Forzar el caso borde | Un inmueble no tiene dos contratos vigentes |
| CP-01c | Cerrar y abrir la app después de CP-01a | El resultado se conserva |
| CP-01d | Repetir en modo avión | Funciona igual |

### HU-02 Contrato y garantía

**Pruebas unitarias sugeridas**
- Caso correcto: veo estado y vencimiento.
- Caso borde: Cerrar exige registrar qué pasó con la garantía.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-02a | Con datos cargados, cargo vigencia, monto y garantía | Veo estado y vencimiento |
| CP-02b | Forzar el caso borde | Cerrar exige registrar qué pasó con la garantía |
| CP-02c | Cerrar y abrir la app después de CP-02a | El resultado se conserva |
| CP-02d | Repetir en modo avión | Funciona igual |

### HU-03 Acta con fotos

**Pruebas unitarias sugeridas**
- Caso correcto: se comparan lado a lado.
- Caso borde: Un acta firmada no se modifica.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-03a | Con datos cargados, tomo fotos al entregar y devolver | Se comparan lado a lado |
| CP-03b | Forzar el caso borde | Un acta firmada no se modifica |
| CP-03c | Cerrar y abrir la app después de CP-03a | El resultado se conserva |
| CP-03d | Repetir en modo avión | Funciona igual |

### HU-04 Cobro mensual y recibos

**Pruebas unitarias sugeridas**
- Caso correcto: genero el recibo en PDF.
- Caso borde: No se crea dos veces el cargo del mismo mes.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-04a | Con datos cargados, registro el pago del mes | Genero el recibo en PDF |
| CP-04b | Forzar el caso borde | No se crea dos veces el cargo del mismo mes |
| CP-04c | Cerrar y abrir la app después de CP-04a | El resultado se conserva |
| CP-04d | Repetir en modo avión | Funciona igual |

### HU-05 Avisos de mora

**Pruebas unitarias sugeridas**
- Caso correcto: el alquiler aparece en mora.
- Caso borde: Un pago parcial mantiene el saldo en mora.
- Datos vacíos o inválidos devuelven un error claro.

| ID | Pasos | Resultado esperado |
|---|---|---|
| CP-05a | Con datos cargados, pasa el día de pago | El alquiler aparece en mora |
| CP-05b | Forzar el caso borde | Un pago parcial mantiene el saldo en mora |
| CP-05c | Cerrar y abrir la app después de CP-05a | El resultado se conserva |
| CP-05d | Repetir en modo avión | Funciona igual |

## Permisos y errores
- [ ] Denegar cada permiso y comprobar que hay alternativa o explicación.
- [ ] Llenar 1.000 registros y revisar que las listas sigan fluidas.
- [ ] Actualizar desde la versión anterior sin perder datos.

## Lista antes de publicar
- [ ] Todos los casos en verde en un teléfono Android real.
- [ ] Respaldo y restauración probados.
- [ ] Textos revisados.

## Registro de ejecución
| Fecha | Versión | Teléfono | Casos fallidos | Notas |
|---|---|---|---|---|
| | | | | |
