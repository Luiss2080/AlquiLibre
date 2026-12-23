import type { SQLiteDatabase } from 'expo-sqlite';

export type EstadoReclamo = 'abierto' | 'en_curso' | 'resuelto';
export type PrioridadReclamo = 'baja' | 'media' | 'alta';

export interface Reclamo {
  id: number;
  propiedad_id: number | null;
  inquilino_id: number | null;
  categoria: string;
  asunto: string;
  detalle: string | null;
  prioridad: PrioridadReclamo;
  estado: EstadoReclamo;
  creado: string;
  actualizado: string;
  autor: string | null;
}

export interface ReclamoDeLista extends Reclamo {
  propiedad: string | null;
  inquilino: string | null;
}

export type NuevoReclamo = Pick<Reclamo, 'propiedad_id' | 'inquilino_id' | 'categoria' | 'asunto' | 'detalle' | 'prioridad' | 'autor'>;

/** Fecha y hora local AAAA-MM-DD HH:MM. */
export function marcaDeTiempo(f: Date = new Date()): string {
  const d = (n: number) => String(n).padStart(2, '0');
  return `${f.getFullYear()}-${d(f.getMonth() + 1)}-${d(f.getDate())} ${d(f.getHours())}:${d(f.getMinutes())}`;
}

export async function listarReclamos(db: SQLiteDatabase): Promise<ReclamoDeLista[]> {
  return db.getAllAsync<ReclamoDeLista>(
    `SELECT r.*, p.nombre AS propiedad, i.nombre AS inquilino FROM reclamos r
     LEFT JOIN propiedades p ON p.id = r.propiedad_id LEFT JOIN inquilinos i ON i.id = r.inquilino_id
     ORDER BY CASE r.estado WHEN 'abierto' THEN 0 WHEN 'en_curso' THEN 1 ELSE 2 END,
              CASE r.prioridad WHEN 'alta' THEN 0 WHEN 'media' THEN 1 ELSE 2 END, r.actualizado DESC`,
  );
}

export async function obtenerReclamo(db: SQLiteDatabase, id: number): Promise<ReclamoDeLista | null> {
  return db.getFirstAsync<ReclamoDeLista>(
    `SELECT r.*, p.nombre AS propiedad, i.nombre AS inquilino FROM reclamos r
     LEFT JOIN propiedades p ON p.id = r.propiedad_id LEFT JOIN inquilinos i ON i.id = r.inquilino_id WHERE r.id = ?`,
    id,
  );
}

export async function crearReclamo(db: SQLiteDatabase, d: NuevoReclamo): Promise<number> {
  const t = marcaDeTiempo();
  const r = await db.runAsync(
    `INSERT INTO reclamos (propiedad_id, inquilino_id, categoria, asunto, detalle, prioridad, estado, creado, actualizado, autor)
     VALUES (?, ?, ?, ?, ?, ?, 'abierto', ?, ?, ?)`,
    d.propiedad_id, d.inquilino_id, d.categoria, d.asunto.trim(), d.detalle?.trim() || null, d.prioridad, t, t, d.autor,
  );
  return r.lastInsertRowId;
}

export async function cambiarEstadoReclamo(db: SQLiteDatabase, id: number, estado: EstadoReclamo): Promise<void> {
  await db.runAsync('UPDATE reclamos SET estado = ?, actualizado = ? WHERE id = ?', estado, marcaDeTiempo(), id);
}

export async function eliminarReclamo(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reclamos WHERE id = ?', id);
}

/** Vuelve a insertar un reclamo borrado (para «Deshacer»). */
export async function restaurarReclamo(db: SQLiteDatabase, r: Reclamo): Promise<void> {
  await db.runAsync(
    `INSERT OR REPLACE INTO reclamos (id, propiedad_id, inquilino_id, categoria, asunto, detalle, prioridad, estado, creado, actualizado, autor)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    r.id, r.propiedad_id, r.inquilino_id, r.categoria, r.asunto, r.detalle, r.prioridad, r.estado, r.creado, r.actualizado, r.autor,
  );
}
