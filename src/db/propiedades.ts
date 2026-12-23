import type { SQLiteDatabase } from 'expo-sqlite';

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

export async function actualizarPropiedad(db: SQLiteDatabase, id: number, d: NuevoPropiedad): Promise<void> {
  await db.runAsync(
    'UPDATE propiedades SET nombre = ?, direccion = ?, monto_mensual = ?, tipo = ? WHERE id = ?',
    d.nombre,
    d.direccion,
    d.monto_mensual,
    d.tipo,
    id,
  );
}

/** No se borra una propiedad que tuvo inquilinos: se conserva su historial. */
export async function eliminarPropiedad(db: SQLiteDatabase, id: number): Promise<void> {
  const f = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM inquilinos WHERE propiedad_id = ?', id);
  if ((f?.n ?? 0) > 0) throw new Error('Esta propiedad tiene inquilinos registrados y no se puede borrar');
  await db.runAsync('DELETE FROM propiedades WHERE id = ?', id);
}
