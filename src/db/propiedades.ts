import type { SQLiteDatabase } from 'expo-sqlite';

import { planCambioAlquiler } from '../lib/alquiler';
import { periodoDe } from '../lib/pagos';
import type { NuevoPropiedad, Propiedad } from './tipos';

export interface PropiedadConEstado extends Propiedad {
  inquilino_vigente: string | null;
}

export async function listarPropiedades(db: SQLiteDatabase): Promise<PropiedadConEstado[]> {
  return db.getAllAsync<PropiedadConEstado>(
    `SELECT p.*, (SELECT i.nombre FROM inquilinos i WHERE i.propiedad_id = p.id AND i.fecha_baja IS NULL LIMIT 1) AS inquilino_vigente
     FROM propiedades p ORDER BY p.id DESC`,
  );
}

export async function obtenerPropiedad(db: SQLiteDatabase, id: number): Promise<Propiedad | null> {
  return db.getFirstAsync<Propiedad>('SELECT * FROM propiedades WHERE id = ?', id);
}

export async function crearPropiedad(db: SQLiteDatabase, d: NuevoPropiedad): Promise<number> {
  const r = await db.runAsync(
    'INSERT INTO propiedades (nombre, direccion, monto_mensual, tipo) VALUES (?, ?, ?, ?)',
    d.nombre,
    d.direccion,
    d.monto_mensual,
    d.tipo,
  );
  return r.lastInsertRowId;
}

export async function actualizarPropiedad(db: SQLiteDatabase, id: number, d: NuevoPropiedad, hoy: Date = new Date()): Promise<void> {
  const actual = await db.getFirstAsync<{ monto_mensual: number; ocupada: number }>(
    'SELECT monto_mensual, EXISTS (SELECT 1 FROM inquilinos WHERE propiedad_id = ? AND fecha_baja IS NULL) AS ocupada FROM propiedades WHERE id = ?',
    id,
    id,
  );
  const plan = planCambioAlquiler(actual?.monto_mensual ?? d.monto_mensual, d.monto_mensual, !!actual?.ocupada, hoy);
  await db.runAsync(
    'UPDATE propiedades SET nombre = ?, direccion = ?, monto_mensual = ?, monto_nuevo = ?, monto_desde = ?, tipo = ? WHERE id = ?',
    d.nombre,
    d.direccion,
    plan.monto_mensual,
    plan.monto_nuevo,
    plan.monto_desde,
    d.tipo,
    id,
  );
}

/** Aplica los cambios de alquiler programados cuyo período ya empezó. */
export async function aplicarCambiosDeAlquiler(db: SQLiteDatabase, hoy: Date = new Date()): Promise<void> {
  await db.runAsync(
    'UPDATE propiedades SET monto_mensual = monto_nuevo, monto_nuevo = NULL, monto_desde = NULL WHERE monto_desde IS NOT NULL AND monto_nuevo IS NOT NULL AND monto_desde <= ?',
    periodoDe(hoy),
  );
}

/** No se borra una propiedad que tuvo inquilinos: se conserva su historial. */
export async function eliminarPropiedad(db: SQLiteDatabase, id: number): Promise<void> {
  const f = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM inquilinos WHERE propiedad_id = ?', id);
  if ((f?.n ?? 0) > 0) throw new Error('Esta propiedad tiene inquilinos registrados y no se puede borrar');
  await db.runAsync('DELETE FROM propiedades WHERE id = ?', id);
}
