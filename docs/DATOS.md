# Modelo de datos — AlquiLibre

Base SQLite local (expo-sqlite). La parte 1 describe **las tablas que ya existen en el código**; la parte 2, los **cambios propuestos** para la propuesta.

## Convenciones
- Claves `id INTEGER PRIMARY KEY AUTOINCREMENT`; referencias `<entidad>_id`.
- Fechas como texto ISO 8601. Importes como `REAL`, redondeados a 2 decimales al calcular.
- Las migraciones van en `src/db/schema.ts`: se agrega una al final y **nunca se edita una publicada**.
- Activar `PRAGMA foreign_keys = ON` y usar transacciones cuando se escriben varias tablas.
- Consultas siempre con parámetros, sin concatenar texto del usuario.

## 1. Tablas actuales

### `propiedades`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| nombre | TEXT | Texto |
| direccion | TEXT | Texto |
| monto_mensual | REAL | Importe en Bs, mayor o igual a 0 |

### `inquilinos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| propiedad_id | INTEGER | Referencia a la tabla relacionada |
| nombre | TEXT | Texto |
| telefono | TEXT | Teléfono con código de país para WhatsApp |
| dia_cobro | TEXT | Texto |
| fecha_ingreso | TEXT | Fecha en formato ISO 8601 |
| garantia | REAL | Número |

### `pagos`

| Campo | Tipo | Descripción |
|---|---|---|
| id | INTEGER | Clave primaria |
| inquilino_id | INTEGER | Referencia a la tabla relacionada |
| periodo | TEXT | Texto |
| monto | REAL | Importe en Bs, mayor o igual a 0 |
| fecha | TEXT | Fecha en formato ISO 8601 |
| recibo_nro | TEXT | Texto |

## 2. Cambios propuestos

El SQL es una guía. Antes de aplicarlo, comparalo con las tablas actuales: si un concepto ya existe con otro nombre, reutilizalo en lugar de duplicarlo, y definí las referencias y valores por defecto.

### HU-01 Inmuebles e inquilinos

Tabla nueva `inmuebles`:

```sql
CREATE TABLE inmuebles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nombre TEXT,
  direccion TEXT
);
```

- `nombre`: texto.
- `direccion`: texto.

La tabla `inquilinos` ya tiene los campos necesarios (nombre, telefono).

Regla a respetar: Un inmueble no tiene dos contratos vigentes.

### HU-02 Contrato y garantía

Tabla nueva `contratos`:

```sql
CREATE TABLE contratos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inmueble_id INTEGER,
  inquilino_id INTEGER,
  desde TEXT,
  hasta TEXT,
  monto REAL,
  garantia REAL
);
```

- `inmueble_id`: referencia a la tabla relacionada.
- `inquilino_id`: referencia a la tabla relacionada.
- `desde`: fecha en formato iso 8601.
- `hasta`: fecha en formato iso 8601.
- `monto`: importe en bs, mayor o igual a 0.
- `garantia`: número.

Regla a respetar: Cerrar exige registrar qué pasó con la garantía.

### HU-03 Acta con fotos

Tabla nueva `actas`:

```sql
CREATE TABLE actas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contrato_id INTEGER,
  tipo TEXT
);
```

- `contrato_id`: referencia a la tabla relacionada.
- `tipo`: texto.

Tabla nueva `acta_fotos`:

```sql
CREATE TABLE acta_fotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  acta_id INTEGER,
  uri TEXT,
  ambiente TEXT
);
```

- `acta_id`: referencia a la tabla relacionada.
- `uri`: ruta local del archivo.
- `ambiente`: texto.

Regla a respetar: Un acta firmada no se modifica.

### HU-04 Cobro mensual y recibos

Tabla nueva `cargos`:

```sql
CREATE TABLE cargos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  contrato_id INTEGER,
  mes TEXT,
  monto REAL
);
```

- `contrato_id`: referencia a la tabla relacionada.
- `mes`: texto.
- `monto`: importe en bs, mayor o igual a 0.

Columnas nuevas en `pagos`:

```sql
ALTER TABLE pagos ADD COLUMN cargo_id INTEGER;
```

- `cargo_id`: referencia a la tabla relacionada.

Regla a respetar: No se crea dos veces el cargo del mismo mes.

### HU-05 Avisos de mora

Columnas nuevas en `contratos`:

```sql
ALTER TABLE contratos ADD COLUMN dia_pago INTEGER;
ALTER TABLE contratos ADD COLUMN aviso_id INTEGER;
```

- `dia_pago`: texto.
- `aviso_id`: referencia a la tabla relacionada.

Regla a respetar: Un pago parcial mantiene el saldo en mora.

## 3. Integridad y validaciones
- RP-01: Un inmueble no tiene dos contratos vigentes. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-02: Cerrar exige registrar qué pasó con la garantía. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-03: Un acta firmada no se modifica. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-04: No se crea dos veces el cargo del mismo mes. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.
- RP-05: Un pago parcial mantiene el saldo en mora. Validar en `src/lib/` y, si se puede, también con una restricción o transacción en la base.

## 4. Índices recomendados
- Un índice por cada columna `_id` usada en listados.
- Un índice por las fechas que se filtran.

## 5. Respaldo y privacidad
- Exportar todas las tablas a un archivo con fecha y permitir restaurarlo en una instalación limpia.
- No guardar datos que ninguna pantalla use.
- Borrar un registro borra también sus fotos y archivos.
