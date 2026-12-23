# Modelo de datos — AlquiLibre

> Diseño detallado de la base SQLite: campos, validaciones, consultas y migraciones. Complementa la sección 6 de [SPEC.md](SPEC.md).

## 1. Convenciones

- Base local `SQLite` con `expo-sqlite`; versión del esquema en `PRAGMA user_version`.
- Claves primarias `INTEGER AUTOINCREMENT` llamadas `id`.
- Fechas como texto ISO `AAAA-MM-DD` (y `AAAA-MM-DDTHH:MM` cuando hay hora). Nunca se guardan textos como «hoy».
- Montos como `REAL` en bolivianos; se redondean a 2 decimales al guardar y se formatean al mostrar.
- Booleanos como `INTEGER` 0/1.
- Los textos se guardan sin espacios sobrantes (`trim()`).
- Todas las consultas usan parámetros (`?`), nunca concatenan texto del usuario.
- Las claves foráneas se activan con `PRAGMA foreign_keys = ON` al abrir la base.

## 2. Relaciones

| Campo | Apunta a | Comportamiento |
|---|---|---|
| `inquilinos.propiedad_id` | `propiedades` | Sin borrado en cascada; no se borra una propiedad con inquilinos (vigentes o de baja) |
| `pagos.inquilino_id` | `inquilinos` | `RESTRICT`: no se puede borrar un inquilino con pagos (RN-08); se da de baja |

```
propiedades  ──<  inquilinos
inquilinos  ──<  pagos
pagos
```

## 3. Detalle por tabla

### 3.1 `propiedades`

Inmuebles con su alquiler mensual y garantía.

| Campo | Tipo SQL → TS | Control en formulario | Validación | Mensaje de error |
|---|---|---|---|---|
| `id` | INTEGER | Automático | Clave primaria | — |
| `nombre` | TEXT → `string` | Texto | Obligatorio; Texto de 1 a 80 caracteres sin espacios sobrantes | «Escribe nombre» |
| `direccion` | TEXT → `string \| null` | Texto | Opcional; Texto de 1 a 80 caracteres sin espacios sobrantes | «Escribe direccion» |
| `monto_mensual` | REAL → `number` | Numérico decimal | Obligatorio; Mayor a 0; Hasta 2 decimales | «Ingresa un monto mayor a 0» |

**Consultas base** (en `src/db/propiedades.ts`):

```ts
listar(): Promise<Propiedad[]>            // SELECT * FROM propiedades ORDER BY id DESC
obtener(id: number): Promise<Propiedad | null>   // SELECT * FROM propiedades WHERE id = ?
crear(datos: NuevoPropiedad): Promise<number>   // INSERT INTO propiedades (nombre, direccion, monto_mensual) VALUES (?, ?, ?)
actualizar(id: number, datos: NuevoPropiedad): Promise<void>   // UPDATE propiedades SET nombre = ?, direccion = ?, monto_mensual = ? WHERE id = ?
eliminar(id: number): Promise<void>      // DELETE FROM propiedades WHERE id = ?
```

### 3.2 `inquilinos`

Quién ocupa cada propiedad, día de cobro y vigencia del contrato.

| Campo | Tipo SQL → TS | Control en formulario | Validación | Mensaje de error |
|---|---|---|---|---|
| `id` | INTEGER | Automático | Clave primaria | — |
| `propiedad_id` | INTEGER → `number \| null` | Selector de propiedades | Opcional; Debe existir en `propiedades` | «Elige un registro» |
| `nombre` | TEXT → `string` | Texto | Obligatorio; Texto de 1 a 80 caracteres sin espacios sobrantes | «Escribe nombre» |
| `telefono` | TEXT → `string \| null` | Teléfono | Opcional; Solo dígitos, 7 a 15 caracteres (se ignoran espacios y guiones) | «Teléfono no válido» |
| `dia_cobro` | INTEGER → `number` | Numérico entero | Obligatorio; Entero mayor o igual a 0; Valor inicial `1` | «Ingresa un número entero» |
| `fecha_ingreso` | TEXT → `string \| null` | Fecha | Opcional; Fecha real en formato AAAA-MM-DD | «Fecha no válida» |
| `garantia` | REAL → `number` | Numérico decimal | Obligatorio; Mayor o igual a 0; Hasta 2 decimales; Valor inicial `0` | «Ingresa un número válido» |
| `fin_contrato` | TEXT → `string \| null` | Fecha | Opcional (nulo = indefinido); fecha real AAAA-MM-DD, igual o posterior a `fecha_ingreso`. Migración 2 | «Fecha no válida» |
| `fecha_baja` | TEXT → `string \| null` | Automático (botón «Dar de baja») | Nulo = vigente; fecha real AAAA-MM-DD. Migración 2 | — |

**Índices recomendados** (agregarlos en la migración si aún no existen):

```sql
CREATE INDEX IF NOT EXISTS idx_inquilinos_propiedad_id ON inquilinos(propiedad_id);
CREATE INDEX IF NOT EXISTS idx_inquilinos_fecha_ingreso ON inquilinos(fecha_ingreso);
```

**Consultas base** (en `src/db/inquilinos.ts`):

```ts
listar(): Promise<Inquilino[]>            // SELECT * FROM inquilinos ORDER BY id DESC
obtener(id: number): Promise<Inquilino | null>   // SELECT * FROM inquilinos WHERE id = ?
crear(datos: NuevoInquilino): Promise<number>   // INSERT INTO inquilinos (propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia, fin_contrato) VALUES (?, ?, ?, ?, ?, ?, ?)
actualizar(id: number, datos: NuevoInquilino): Promise<void>   // UPDATE inquilinos SET propiedad_id = ?, nombre = ?, telefono = ?, dia_cobro = ?, fecha_ingreso = ?, garantia = ?, fin_contrato = ? WHERE id = ?
eliminar(id: number): Promise<void>      // solo si no tiene pagos (RN-08); si los tiene, lanza error y se usa darDeBaja
darDeBaja(id: number, fecha: string): Promise<void>   // UPDATE inquilinos SET fecha_baja = ? WHERE id = ?
vigentePorPropiedad(propiedad_id: number): Promise<Inquilino | null>   // WHERE propiedad_id = ? AND fecha_baja IS NULL (RN-01)
listarPorPropiedad(propiedad_id: number): Promise<Inquilino[]>   // WHERE propiedad_id = ? (incluye bajas, para el historial)
```

### 3.3 `pagos`

Cada pago por período con su número de recibo.

| Campo | Tipo SQL → TS | Control en formulario | Validación | Mensaje de error |
|---|---|---|---|---|
| `id` | INTEGER | Automático | Clave primaria | — |
| `inquilino_id` | INTEGER → `number` | Selector de inquilinos | Obligatorio; Debe existir en `inquilinos` | «Elige un registro» |
| `periodo` | TEXT → `string` | Texto | Obligatorio; Texto de 1 a 80 caracteres sin espacios sobrantes | «Escribe periodo» |
| `monto` | REAL → `number` | Numérico decimal | Obligatorio; Mayor a 0; Hasta 2 decimales | «Ingresa un monto mayor a 0» |
| `fecha` | TEXT → `string` | Fecha | Obligatorio; Fecha real en formato AAAA-MM-DD | «Fecha no válida» |
| `recibo_nro` | INTEGER → `number \| null` | Numérico entero | Opcional; Entero mayor o igual a 0 | «Ingresa un número entero» |

**Índices recomendados** (agregarlos en la migración si aún no existen):

```sql
CREATE INDEX IF NOT EXISTS idx_pagos_inquilino_id ON pagos(inquilino_id);
CREATE INDEX IF NOT EXISTS idx_pagos_fecha ON pagos(fecha);
```

**Consultas base** (en `src/db/pagos.ts`):

```ts
listar(): Promise<Pago[]>            // SELECT * FROM pagos ORDER BY id DESC
obtener(id: number): Promise<Pago | null>   // SELECT * FROM pagos WHERE id = ?
crear(datos: NuevoPago): Promise<number>   // INSERT INTO pagos (inquilino_id, periodo, monto, fecha, recibo_nro) VALUES (?, ?, ?, ?, ?)
actualizar(id: number, datos: NuevoPago): Promise<void>   // UPDATE pagos SET inquilino_id = ?, periodo = ?, monto = ?, fecha = ?, recibo_nro = ? WHERE id = ?
eliminar(id: number): Promise<void>      // DELETE FROM pagos WHERE id = ?
listarPorInquilino(inquilino_id: number): Promise<Pago[]>   // WHERE inquilino_id = ?
```

## 4. Tipos TypeScript

Copiar a `src/db/tipos.ts`:

```ts
export interface Propiedad {
  id: number;
  nombre: string;
  direccion: string | null;
  monto_mensual: number;
}
export type NuevoPropiedad = Omit<Propiedad, 'id'>;

export interface Inquilino {
  id: number;
  propiedad_id: number | null;
  nombre: string;
  telefono: string | null;
  dia_cobro: number;
  fecha_ingreso: string | null;
  garantia: number;
  fin_contrato: string | null; // migración 2
  fecha_baja: string | null; // migración 2
}
export type NuevoInquilino = Omit<Inquilino, 'id'>;

export interface Pago {
  id: number;
  inquilino_id: number;
  periodo: string;
  monto: number;
  fecha: string;
  recibo_nro: number | null;
}
export type NuevoPago = Omit<Pago, 'id'>;

```

## 5. Valores permitidos (enumeraciones)

Esta app no usa columnas con valores cerrados.

## 6. Migraciones

Migración 1 = esquema inicial (ya en `src/db/schema.ts`). Cada cambio posterior es una migración nueva al final de la lista; nunca se edita una ya publicada.

| Versión | Fase | Motivo |
|---|---|---|
| 2 | 2 | Fecha de fin de contrato para los avisos de vencimiento (nula si es indefinido). |
| 3 | 3 | Proteger el historial: los pagos ya no se borran en cascada (RN-08). |
| 4 | 5 | Ajustes: plantilla de mensaje y preferencias de aviso (el PIN va en `expo-secure-store`, no en SQLite). |
| 5 | CrucePass | Tipo de propiedad, nota y método del pago, y quién lo registró. |
| 6 | CrucePass 2 | Favoritos, avisos leídos de la bandeja y reclamos de inquilinos (todo con `IF NOT EXISTS`). |
| 7 | Propuesta v2 | `inquilinos.garantia_devuelta` y `garantia_nota` (RN-11); tablas `actas` (una de entrega y una de devolución por inquilino, `UNIQUE (inquilino_id, tipo)`) y `acta_fotos` (ambiente y foto como data URI, viaja en el respaldo). Triggers: un acta firmada no se actualiza ni cambia sus fotos (RN-12); la restauración los quita y los vuelve a crear. |
| 8 | SPEC §7 | `propiedades.monto_nuevo` y `monto_desde`: cambio de alquiler programado para el próximo período con la propiedad ocupada (RN-13); se aplica solo al abrir la base y al listar los cobros. |

Las migraciones corren serializadas por base (nunca dos a la vez) y cada una vuelve a leer `user_version` dentro de su transacción, así que reintentar o abrir dos pestañas no las aplica dos veces. La base de cuentas (`alquilibre-cuentas.db`) tiene su propia lista; su migración 2 agrega `perfiles` (foto y color del avatar de cada cuenta).

**Migración 2** (fase 2)

```sql
ALTER TABLE inquilinos ADD COLUMN fin_contrato TEXT;
ALTER TABLE inquilinos ADD COLUMN fecha_baja TEXT;
CREATE INDEX IF NOT EXISTS idx_inquilinos_propiedad_id ON inquilinos(propiedad_id);
```

**Migración 3** (fase 3). SQLite no cambia una clave foránea con `ALTER`; se recrea la tabla `pagos` copiando los datos:

```sql
CREATE TABLE pagos_nueva (id INTEGER PRIMARY KEY AUTOINCREMENT, inquilino_id INTEGER NOT NULL REFERENCES inquilinos(id) ON DELETE RESTRICT, periodo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL, recibo_nro INTEGER);
INSERT INTO pagos_nueva SELECT * FROM pagos;
DROP TABLE pagos;
ALTER TABLE pagos_nueva RENAME TO pagos;
CREATE UNIQUE INDEX idx_pagos_recibo_nro ON pagos(recibo_nro) WHERE recibo_nro IS NOT NULL;
CREATE INDEX idx_pagos_inquilino_id ON pagos(inquilino_id);
```

**Migración 4** (fase 5)

```sql
CREATE TABLE ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);
```

**Migración 6** (CrucePass 2)

```sql
CREATE TABLE IF NOT EXISTS favoritos (tipo TEXT NOT NULL CHECK (tipo IN ('propiedad','inquilino')), ref_id INTEGER NOT NULL, creado TEXT NOT NULL, PRIMARY KEY (tipo, ref_id));
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (id INTEGER PRIMARY KEY AUTOINCREMENT, propiedad_id INTEGER, inquilino_id INTEGER, categoria TEXT NOT NULL, asunto TEXT NOT NULL, detalle TEXT, prioridad TEXT NOT NULL CHECK (prioridad IN ('baja','media','alta')), estado TEXT NOT NULL CHECK (estado IN ('abierto','en_curso','resuelto')), creado TEXT NOT NULL, actualizado TEXT NOT NULL, autor TEXT);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON reclamos(estado);
```

## 7. Esquema inicial completo

```sql
CREATE TABLE propiedades (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, direccion TEXT, monto_mensual REAL NOT NULL);
CREATE TABLE inquilinos (id INTEGER PRIMARY KEY AUTOINCREMENT, propiedad_id INTEGER REFERENCES propiedades(id) ON DELETE SET NULL, nombre TEXT NOT NULL, telefono TEXT, dia_cobro INTEGER NOT NULL DEFAULT 1, fecha_ingreso TEXT, garantia REAL NOT NULL DEFAULT 0);
CREATE TABLE pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, inquilino_id INTEGER NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE, periodo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL, recibo_nro INTEGER);
```

## 8. Reglas de integridad que NO delega a la base

- **RN-01** Cada propiedad puede tener un solo inquilino vigente a la vez (sin `fecha_baja`).
- **RN-02** El período de un pago es un mes (formato AAAA-MM) y no puede registrarse dos veces completo.
- **RN-03** Un pago puede ser parcial: el saldo del período queda pendiente hasta completar el monto mensual.
- **RN-04** Un inquilino está moroso cuando pasó su día de cobro y el período actual no está completo (contrato vencido con saldo sigue moroso; ver SPEC).
- **RN-05** Los recibos se numeran de forma correlativa y no se reutilizan.
- **RN-06** La garantía es informativa: se registra, no se descuenta automáticamente.
- **RN-07** El aviso de vencimiento de contrato se programa 30 y 7 días antes.
- **RN-08** Un inquilino con pagos no se borra; se da de baja (`fecha_baja`).
- **RN-09** Bloqueo local con PIN/biometría opcional; el PIN no se guarda en SQLite.
- **RN-11** Al dar de baja se registra qué pasó con la garantía (retenerla exige motivo).
- **RN-13** Un cambio de alquiler con la propiedad ocupada aplica desde el próximo período.

La **RN-12** (acta firmada inmutable) sí la cuida la base con triggers, además de la interfaz.

Estas reglas se implementan en `src/lib/` como funciones puras y se prueban de forma automática (ver [PRUEBAS.md](PRUEBAS.md)).
