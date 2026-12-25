# Pantallas y flujos — AlquiLibre

> Guía de interfaz para construir cada pantalla: ruta, contenido, estados y bosquejo. Complementa la sección 5 de [SPEC.md](SPEC.md).

## 1. Mapa de rutas

| Pantalla | Archivo (Expo Router) | Tipo |
|---|---|---|
| Iniciar sesión | `app/login.tsx` | Pública; acceso rápido de prueba solo en desarrollo |
| Crear cuenta | `app/registro.tsx` | Pública; crea un dueño y muestra su código de recuperación |
| Recuperar acceso | `app/recuperar.tsx` | Pública; con el código de recuperación |
| Inicio | `app/(app)/(tabs)/index.tsx` | Pestaña |
| Inmuebles | `app/(app)/(tabs)/propiedades.tsx` | Pestaña con buscador y filtros |
| Cobrar (botón central) | `app/(app)/(tabs)/cobrar.tsx` → `app/(app)/registrar-pago.tsx` | Formulario |
| Inquilinos | `app/(app)/(tabs)/inquilinos.tsx` | Pestaña con buscador y filtros |
| Ajustes | `app/(app)/(tabs)/ajustes.tsx` | Pestaña |
| Detalle de propiedad | `app/(app)/propiedad/[id].tsx` | Detalle |
| Formulario de propiedad | `app/(app)/propiedad-form.tsx` | Formulario (solo dueño) |
| Detalle de inquilino | `app/(app)/inquilino/[id].tsx` | Detalle |
| Formulario de inquilino | `app/(app)/inquilino-form.tsx` | Formulario (solo dueño) |
| Recibo | `app/(app)/recibo/[id].tsx` | Detalle; PDF y WhatsApp |
| Recibos | `app/(app)/recibos.tsx` | Lista agrupada por mes |
| Morosos | `app/(app)/morosos.tsx` | Lista |
| Resumen mensual | `app/(app)/resumen-mensual.tsx` | Detalle (solo dueño) |
| Equipo | `app/(app)/equipo.tsx` | Lista (solo dueño) |
| Cambiar contraseña | `app/(app)/cambiar-clave.tsx` | Formulario |
| Datos para el recibo | `app/(app)/datos-recibo.tsx` | Formulario (solo dueño) |
| Bienvenida | `app/bienvenida.tsx` | Pública; tres pasos la primera vez (se puede saltar) |
| Notificaciones | `app/(app)/notificaciones.tsx` | Bandeja con filtros, leído/no leído y deslizar |
| Estadísticas | `app/(app)/estadisticas.tsx` | Gráficos de cobranza, ocupación y métodos |
| Historial de pagos | `app/(app)/historial.tsx` | Lista con rango, método, búsqueda y orden |
| Favoritos | `app/(app)/favoritos.tsx` | Lista; quitar deslizando, con deshacer |
| Reclamos | `app/(app)/reclamos.tsx`, `reclamo-form.tsx`, `reclamo/[id].tsx` | Lista, formulario y seguimiento |
| Ayuda | `app/(app)/ayuda.tsx` | Preguntas frecuentes y reporte de problemas |
| Mi perfil | `app/(app)/perfil.tsx` | Foto, color del avatar y nombre |
| Preferencias | `app/(app)/preferencias.tsx` | Tema (Sistema, Claro, Oscuro), tamaño de texto, reducir movimiento, ocultar montos, bloqueo con PIN y huella, volver a ver la bienvenida |
| Respaldo | `app/(app)/respaldo.tsx` | Exportar y restaurar los datos (JSON); restaurar eligiendo el archivo o pegando el texto |
| Dar de baja | `app/(app)/baja/[id].tsx` | Formulario: cierre del contrato con el destino de la garantía (RP-02, solo dueño) |
| Acta de entrega o devolución | `app/(app)/acta/[id].tsx?tipo=entrega\|devolucion` | Fotos por ambiente, nota y firma; firmada no se modifica (RP-03) |
| Comparar actas | `app/(app)/acta-comparar/[id].tsx` | Entrega y devolución lado a lado por ambiente |
| Bloqueo con PIN | `src/components/PantallaBloqueo.tsx` (sobre todo `app/(app)/`) | Teclado de PIN, huella o rostro, límite de intentos (RN-09) |
| Acerca de | `app/(app)/acerca.tsx` | Versión, términos y privacidad |

Todo lo que está en `app/(app)/` pide sesión; sin sesión redirige a `/login`. Estilo: kit de `src/components/ui/` (fórmula CrucePass), sin `Alert.alert`.

**Convenciones de interfaz**

- Una acción principal por pantalla, en un botón grande abajo o en un botón flotante.
- Los formularios se abren como pantalla completa, validan al enviar y muestran el error junto al campo.
- Toda lista tiene estado vacío con una frase y un botón que lleva a la acción.
- Las acciones que borran piden confirmación explícita con el nombre del registro; los cambios rápidos (favoritos, estados) muestran un aviso breve con «Deshacer».
- En tableta (ancho de 768 o más) el contenido se centra con un ancho máximo, las grillas pasan a 2 o 3 columnas y los formularios a 2 columnas.
- Las animaciones respetan «Reducir movimiento» del sistema y de Preferencias.
- Tema claro u oscuro con los mismos tokens (`bg-superficie`, `text-tinta`…; paleta en `src/ui/tema.ts` y `global.css`); el login va siempre en claro. El tamaño de texto (Normal, Grande, Muy grande) escala todas las clases `text-N`.
- Las listas largas (Historial, Recibos) muestran de a 40 con «Mostrar más»; toda pantalla con datos tiene estado de error con «Reintentar».
- El botón atrás nunca pierde datos sin avisar: si el formulario tiene cambios, se pregunta antes de salir.
- Textos en español de Bolivia, tratando de «tú» y siempre claros; montos como `Bs 1.250,00`.

## 2. Detalle por pantalla

> **Estilo:** NativeWind; la maqueta visual de Inicio y Bloqueo está en [PROMPTS-IMAGENES.md](PROMPTS-IMAGENES.md). La pantalla de «Iniciar sesión» usa una **cuenta local** (usuario y contraseña en el teléfono). No hay botones de Google ni Facebook (no funcionarían sin servidor); al pie están «Síguenos en redes» con sus íconos reales, configurados en `src/config/redes.ts`.

### 2.1 Inicio

- **Archivo:** `app/(app)/(tabs)/index.tsx`
- **Qué muestra:** Cobrado del mes, pendiente, morosos y próximos vencimientos
- **Acciones:** Registrar pago, ver morosos

**Bosquejo**

```
┌──────────────────────────────┐
│ AlquiLibre                   │
├──────────────────────────────┤
│ [ Resumen y alertas ]        │
│                              │
│  ▸ Propiedades              │
│  ▸ Detalle de propiedad     │
│  ▸ Registrar pago           │
│  ▸ Morosos                  │
│                              │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay información para mostrar. |
| Con datos | Cobrado del mes, pendiente, morosos y próximos vencimientos |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

### 2.2 Propiedades

- **Archivo:** `app/(app)/(tabs)/propiedades.tsx`
- **Qué muestra:** Lista con estado (libre u ocupada) y alquiler
- **Acciones:** Crear, editar
- **Historias relacionadas:** HU-01 (sugerido por coincidencia de temas; confirmar al construir).

**Bosquejo**

```
┌──────────────────────────────┐
│ ←  Propiedades                 │
├──────────────────────────────┤
│ nombre · monto_mensual       │
│ nombre · monto_mensual       │
│ nombre · monto_mensual       │
│                              │
│                         (+)  │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay propiedades. Toca «Crear» para empezar. |
| Con datos | Lista con estado (libre u ocupada) y alquiler |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

### 2.3 Detalle de propiedad

- **Archivo:** `app/(app)/propiedad/[id].tsx`
- **Qué muestra:** Inquilino actual, historial de pagos, garantía
- **Acciones:** Asignar o dar de baja inquilino
- **Historias relacionadas:** HU-01, HU-02, HU-03 (sugerido por coincidencia de temas; confirmar al construir).

**Bosquejo**

```
┌──────────────────────────────┐
│ ←  Detalle de propiedad        │
├──────────────────────────────┤
│ nombre                       │
│ Resumen / totales            │
├──────────────────────────────┤
│ • registro 1                 │
│ • registro 2                 │
│ • registro 3                 │
│                         (+)  │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay propiedades. Toca «Asignar o dar de baja inquilino» para empezar. |
| Con datos | Inquilino actual, historial de pagos, garantía |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

### 2.4 Formulario de inquilino

- **Archivo:** `app/(app)/inquilino-form.tsx`
- **Qué muestra:** Nombre, teléfono, día de cobro, fecha de ingreso, fin de contrato
- **Acciones:** Guardar
- **Historias relacionadas:** HU-02, HU-05, HU-06 (sugerido por coincidencia de temas; confirmar al construir).

**Campos del formulario**

| Campo | Control | Obligatorio | Validación |
|---|---|---|---|
| propiedad id | Selector de propiedades | No | Debe existir en `propiedades` |
| nombre | Texto | Sí | Texto de 1 a 80 caracteres sin espacios sobrantes |
| telefono | Teléfono | No | Solo dígitos, 7 a 15 caracteres (se ignoran espacios y guiones) |
| dia cobro | Numérico entero | Sí | Entero mayor o igual a 0 |
| fecha ingreso | Fecha | No | Fecha real en formato AAAA-MM-DD |
| garantia | Numérico decimal | Sí | Mayor o igual a 0; Hasta 2 decimales |

**Bosquejo**

```
┌──────────────────────────────┐
│ ←  Formulario de inquilino     │
├──────────────────────────────┤
│ propiedad id                 │
│ [____________________]       │
│ nombre                       │
│ [____________________]       │
│ telefono                     │
│ [____________________]       │
│ dia cobro                    │
│ [____________________]       │
│ fecha ingreso                │
│ [____________________]       │
│                              │
│ [        Guardar        ]    │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay inquilinos. Toca «Guardar» para empezar. |
| Con datos | Nombre, teléfono, día de cobro, fecha de ingreso, fin de contrato |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

### 2.5 Registrar pago

- **Archivo:** `app/(app)/registrar-pago.tsx`
- **Qué muestra:** Período, monto, fecha, nota
- **Acciones:** Guardar y emitir recibo
- **Historias relacionadas:** HU-01, HU-02, HU-03, HU-04, HU-05 (sugerido por coincidencia de temas; confirmar al construir).

**Bosquejo**

```
┌──────────────────────────────┐
│ ←  Registrar pago              │
├──────────────────────────────┤
│ periodo · inquilino_id       │
│ periodo · inquilino_id       │
│ periodo · inquilino_id       │
│                              │
│                         (+)  │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay pagos. Toca «Guardar y emitir recibo» para empezar. |
| Con datos | Período, monto, fecha, nota |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

### 2.6 Morosos

- **Archivo:** `app/(app)/morosos.tsx`
- **Qué muestra:** Inquilinos atrasados con días de atraso y saldo
- **Acciones:** Cobrar por WhatsApp
- **Historias relacionadas:** HU-02, HU-03, HU-04 (sugerido por coincidencia de temas; confirmar al construir).

**Bosquejo**

```
┌──────────────────────────────┐
│ ←  Morosos                     │
├──────────────────────────────┤
│ nombre · fecha               │
│ nombre · fecha               │
│ nombre · fecha               │
│                              │
│                         (+)  │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay información para mostrar. |
| Con datos | Inquilinos atrasados con días de atraso y saldo |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

### 2.7 Resumen mensual

- **Archivo:** `app/(app)/resumen-mensual.tsx`
- **Qué muestra:** Cobrado vs esperado por mes
- **Acciones:** Cambiar mes, exportar
- **Historias relacionadas:** HU-06 (sugerido por coincidencia de temas; confirmar al construir).

**Bosquejo**

```
┌──────────────────────────────┐
│ ←  Resumen mensual             │
├──────────────────────────────┤
│ nombre                       │
│ Resumen / totales            │
├──────────────────────────────┤
│ • registro 1                 │
│ • registro 2                 │
│ • registro 3                 │
│                         (+)  │
└──────────────────────────────┘
```

**Estados**

| Estado | Qué ve el usuario |
|---|---|
| Cargando | Indicador breve; la base es local, rara vez se nota |
| Vacío | Todavía no hay información para mostrar. |
| Con datos | Cobrado vs esperado por mes |
| Error | Mensaje «No se pudo guardar/cargar. Inténtalo de nuevo» con botón de reintento; el error técnico va a la consola |
| Sin cambios (formularios) | El botón guardar queda deshabilitado hasta que haya cambios válidos |

**Accesibilidad:** cada botón con `accessibilityLabel`, áreas táctiles de 48 px o más, no depender solo del color para indicar estado.

## 3. Flujos principales

**HU-01 — Registrar propiedades**

```
abro la app  →  veo el estado vacío con «Agregar propiedad»
```

**HU-02 — Registrar inquilinos y contrato**

```
asigno un inquilino  →  queda ocupada y aparece en la lista con su día de cobro
```

**HU-03 — Registrar pagos y ver morosos**

```
es día 8 y no hay pago del mes  →  aparece en «Morosos» con los días de atraso
```

**HU-04 — Emitir recibos en PDF**

```
toco «Recibo»  →  se genera un PDF con número correlativo, fecha, inquilino, propiedad, período y monto
```

**HU-05 — Recibir recordatorios**

```
llega la fecha del aviso  →  recibo una notificación local con inquilino y fecha
```

**HU-06 — Ver el resumen de ingresos por mes**

```
abro Resumen  →  veo cobrado, pendiente y morosos por mes
```

**Cierre de contrato con garantía y actas (RP-02, RP-03)**

```
detalle del inquilino  →  Acta de entrega: fotos por ambiente  →  Firmar (ya no cambia)
al devolver  →  Acta de devolución  →  Comparar lado a lado  →  Dar de baja
Dar de baja  →  ¿qué pasó con la garantía? (completa, en parte con monto, retenida con motivo)  →  la propiedad queda libre
```

**Bloqueo de la app (RN-09)**

```
Preferencias  →  Pedir PIN (4 a 6 dígitos, dos veces)  →  al abrir con «Recordarme» o volver tras 1 minuto pide el PIN o la huella
5 intentos fallidos  →  espera 30 s (se duplica)  →  «Entrar con mi contraseña» siempre disponible
```
