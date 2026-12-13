# Pantallas — AlquiLibre

## Mapa de navegación
```
app/index.tsx  (Lista principal)
├── app/nuevo.tsx  (Alta)
├── app/detalle/[id].tsx  (Detalle)
├── app/inmuebles-e-inquilinos.tsx  (HU-01, propuesta)
├── app/contrato-y-garantia.tsx  (HU-02, propuesta)
├── app/acta-fotos.tsx  (HU-03, propuesta)
├── app/cobro-mensual-y-recibos.tsx  (HU-04, propuesta)
└── app/avisos-mora.tsx  (HU-05, propuesta)
```
Las rutas marcadas como propuesta son sugeridas; algunas pueden quedar como sección del detalle.

## Elementos comunes
- Encabezado con título y botón volver.
- Botón principal abajo, visible con el teclado cerrado.
- Estado **cargando**, estado **vacío** con la acción para empezar y estado **error** con «Reintentar».
- Confirmación antes de borrar o anular.

## Pantallas ya programadas

### Lista principal — `app/index.tsx`
- **Objetivo:** Ver registros y abrir uno.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Alta — `app/nuevo.tsx`
- **Objetivo:** Cargar un registro nuevo con validación.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

### Detalle — `app/detalle/[id].tsx`
- **Objetivo:** Ver el registro, sus movimientos y el total.
- **Estado vacío:** «Todavía no hay registros».
- **Pendiente:** editar, borrar y buscar.

## Pantallas de la propuesta

### HU-01 Inmuebles e inquilinos — `app/inmuebles-e-inquilinos.tsx`

**Qué muestra:** Fichas y ocupación.

**Objetivo:** tener todo ordenado.

```
┌──────────────────────────────┐
│ ← Inmuebles e inquilinos     │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** asigno un inquilino a un inmueble → veo ocupante actual e historial.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un inmueble no tiene dos contratos vigentes.» |

### HU-02 Contrato y garantía — `app/contrato-y-garantia.tsx`

**Qué muestra:** Contrato y aviso de fin.

**Objetivo:** saber qué se pactó.

```
┌──────────────────────────────┐
│ ← Contrato y garantía        │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** cargo vigencia, monto y garantía → veo estado y vencimiento.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Cerrar exige registrar qué pasó con la garantía.» |

### HU-03 Acta con fotos — `app/acta-fotos.tsx`

**Qué muestra:** Acta por ambiente.

**Objetivo:** probar el estado del inmueble.

```
┌──────────────────────────────┐
│ ← Acta con fotos             │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** tomo fotos al entregar y devolver → se comparan lado a lado.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un acta firmada no se modifica.» |

### HU-04 Cobro mensual y recibos — `app/cobro-mensual-y-recibos.tsx`

**Qué muestra:** Cobros del mes.

**Objetivo:** cobrar con respaldo.

```
┌──────────────────────────────┐
│ ← Cobro mensual y recibos    │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** registro el pago del mes → genero el recibo en PDF.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «No se crea dos veces el cargo del mismo mes.» |

### HU-05 Avisos de mora — `app/avisos-mora.tsx`

**Qué muestra:** Lista de mora con WhatsApp.

**Objetivo:** actuar a tiempo.

```
┌──────────────────────────────┐
│ ← Avisos de mora             │
├──────────────────────────────┤
│ Resumen o búsqueda           │
│ Lista / formulario           │
│ Avisos de validación         │
├──────────────────────────────┤
│      [ Acción principal ]    │
└──────────────────────────────┘
```

**Flujo:** pasa el día de pago → el alquiler aparece en mora.

| Estado | Qué se ve |
|---|---|
| Cargando | Indicador sin bloquear el botón volver |
| Vacío | Explicación corta y botón para empezar |
| Éxito | «Guardado correctamente.» |
| Error | «No se pudo guardar. Intentá de nuevo.» |
| Regla incumplida | «Un pago parcial mantiene el saldo en mora.» |

