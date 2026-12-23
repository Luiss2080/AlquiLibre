/** RP-03: un acta firmada no se modifica (se quitan y se vuelven a crear solo al restaurar un respaldo). */
export const TRIGGERS_ACTAS = `CREATE TRIGGER IF NOT EXISTS acta_firmada_no_cambia BEFORE UPDATE ON actas WHEN OLD.firmada IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'Un acta firmada no se modifica'); END;
CREATE TRIGGER IF NOT EXISTS acta_firmada_sin_fotos_nuevas BEFORE INSERT ON acta_fotos
WHEN (SELECT firmada FROM actas WHERE id = NEW.acta_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'Un acta firmada no se modifica'); END;
CREATE TRIGGER IF NOT EXISTS acta_firmada_sin_borrar_fotos BEFORE DELETE ON acta_fotos
WHEN (SELECT firmada FROM actas WHERE id = OLD.acta_id) IS NOT NULL
BEGIN SELECT RAISE(ABORT, 'Un acta firmada no se modifica'); END;`;

// Cada elemento es una migración. Para cambiar el esquema, AGREGA uno nuevo al final;
// nunca edites uno ya publicado.
export const MIGRACIONES: string[] = [
  `CREATE TABLE propiedades (id INTEGER PRIMARY KEY AUTOINCREMENT, nombre TEXT NOT NULL, direccion TEXT, monto_mensual REAL NOT NULL);
CREATE TABLE inquilinos (id INTEGER PRIMARY KEY AUTOINCREMENT, propiedad_id INTEGER REFERENCES propiedades(id) ON DELETE SET NULL, nombre TEXT NOT NULL, telefono TEXT, dia_cobro INTEGER NOT NULL DEFAULT 1, fecha_ingreso TEXT, garantia REAL NOT NULL DEFAULT 0);
CREATE TABLE pagos (id INTEGER PRIMARY KEY AUTOINCREMENT, inquilino_id INTEGER NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE, periodo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL, recibo_nro INTEGER);`,
  // 2 (fase 2): fin de contrato, baja lógica del inquilino e índice por propiedad.
  `ALTER TABLE inquilinos ADD COLUMN fin_contrato TEXT;
ALTER TABLE inquilinos ADD COLUMN fecha_baja TEXT;
CREATE INDEX IF NOT EXISTS idx_inquilinos_propiedad_id ON inquilinos(propiedad_id);`,
  // 3 (fase 3): los pagos ya no se borran en cascada (RN-08); recibo_nro único.
  `CREATE TABLE pagos_nueva (id INTEGER PRIMARY KEY AUTOINCREMENT, inquilino_id INTEGER NOT NULL REFERENCES inquilinos(id) ON DELETE RESTRICT, periodo TEXT NOT NULL, monto REAL NOT NULL, fecha TEXT NOT NULL, recibo_nro INTEGER);
INSERT INTO pagos_nueva SELECT id, inquilino_id, periodo, monto, fecha, recibo_nro FROM pagos;
DROP TABLE pagos;
ALTER TABLE pagos_nueva RENAME TO pagos;
CREATE UNIQUE INDEX idx_pagos_recibo_nro ON pagos(recibo_nro) WHERE recibo_nro IS NOT NULL;
CREATE INDEX idx_pagos_inquilino_id ON pagos(inquilino_id);
CREATE INDEX idx_pagos_periodo ON pagos(periodo);`,
  // 4 (fase 5): ajustes (plantilla de mensaje y preferencias de aviso).
  `CREATE TABLE ajustes (clave TEXT PRIMARY KEY, valor TEXT NOT NULL);`,
  // 5 (estilo CrucePass): tipo de propiedad (catálogo), nota y método del pago, y quién lo registró.
  `ALTER TABLE propiedades ADD COLUMN tipo TEXT NOT NULL DEFAULT 'departamento';
ALTER TABLE pagos ADD COLUMN nota TEXT;
ALTER TABLE pagos ADD COLUMN metodo TEXT NOT NULL DEFAULT 'efectivo';
ALTER TABLE pagos ADD COLUMN registrado_por TEXT;`,
  // 6 (segunda vuelta CrucePass): favoritos, avisos leídos y reclamos de inquilinos con seguimiento.
  // Todo con IF NOT EXISTS: si se corta a medias y se reintenta, no falla.
  `CREATE TABLE IF NOT EXISTS favoritos (tipo TEXT NOT NULL CHECK (tipo IN ('propiedad', 'inquilino')), ref_id INTEGER NOT NULL, creado TEXT NOT NULL, PRIMARY KEY (tipo, ref_id));
CREATE TABLE IF NOT EXISTS avisos_leidos (clave TEXT PRIMARY KEY, leido TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS reclamos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  propiedad_id INTEGER REFERENCES propiedades(id) ON DELETE SET NULL,
  inquilino_id INTEGER REFERENCES inquilinos(id) ON DELETE SET NULL,
  categoria TEXT NOT NULL DEFAULT 'mantenimiento',
  asunto TEXT NOT NULL,
  detalle TEXT,
  prioridad TEXT NOT NULL DEFAULT 'media' CHECK (prioridad IN ('baja', 'media', 'alta')),
  estado TEXT NOT NULL DEFAULT 'abierto' CHECK (estado IN ('abierto', 'en_curso', 'resuelto')),
  creado TEXT NOT NULL,
  actualizado TEXT NOT NULL,
  autor TEXT
);
CREATE INDEX IF NOT EXISTS idx_reclamos_estado ON reclamos(estado);`,
  // 7 (propuesta v2, RP-02 y RP-03): qué pasó con la garantía al dar de baja y actas de entrega
  // y devolución con fotos por ambiente. Un acta firmada no se modifica (lo impiden los triggers).
  `ALTER TABLE inquilinos ADD COLUMN garantia_devuelta REAL;
ALTER TABLE inquilinos ADD COLUMN garantia_nota TEXT;
CREATE TABLE IF NOT EXISTS actas (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  inquilino_id INTEGER NOT NULL REFERENCES inquilinos(id) ON DELETE CASCADE,
  tipo TEXT NOT NULL CHECK (tipo IN ('entrega', 'devolucion')),
  fecha TEXT NOT NULL,
  nota TEXT,
  firmada TEXT,
  UNIQUE (inquilino_id, tipo)
);
CREATE TABLE IF NOT EXISTS acta_fotos (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  acta_id INTEGER NOT NULL REFERENCES actas(id) ON DELETE CASCADE,
  ambiente TEXT NOT NULL,
  uri TEXT NOT NULL,
  creado TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_acta_fotos_acta ON acta_fotos(acta_id);
${TRIGGERS_ACTAS}`,
  // 8 (SPEC §7): un cambio de alquiler con la propiedad ocupada se programa para el próximo período.
  `ALTER TABLE propiedades ADD COLUMN monto_nuevo REAL;
ALTER TABLE propiedades ADD COLUMN monto_desde TEXT;`,
];

export const TABLAS = ['propiedades', 'inquilinos', 'pagos'] as const;
