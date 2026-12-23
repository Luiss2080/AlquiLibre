import type { SQLiteDatabase } from 'expo-sqlite';

import { puedeAsignarInquilino } from '../lib/validacion';
import type { Inquilino, NuevoInquilino } from './tipos';

export const ERROR_OCUPADA = 'La propiedad ya tiene un inquilino. Da de baja al actual primero';

export async function listarPorPropiedad(db: SQLiteDatabase, propiedadId: number): Promise<Inquilino[]> {
  return db.getAllAsync<Inquilino>(
    'SELECT * FROM inquilinos WHERE propiedad_id = ? ORDER BY fecha_baja IS NOT NULL, id DESC',
    propiedadId,
  );
}

export async function listarInquilinosVigentes(db: SQLiteDatabase): Promise<(Inquilino & { propiedad: string | null })[]> {
  return db.getAllAsync(
    `SELECT i.*, p.nombre AS propiedad FROM inquilinos i LEFT JOIN propiedades p ON p.id = i.propiedad_id
     WHERE i.fecha_baja IS NULL ORDER BY i.nombre`,
  );
}

export async function obtenerInquilino(db: SQLiteDatabase, id: number): Promise<Inquilino | null> {
  return db.getFirstAsync<Inquilino>('SELECT * FROM inquilinos WHERE id = ?', id);
}

/** Crea un inquilino validando RN-01 dentro de una transacción. */
export async function crearInquilino(db: SQLiteDatabase, d: NuevoInquilino): Promise<number> {
  let id = 0;
  await db.withTransactionAsync(async () => {
    if (d.propiedad_id !== null) {
      const existentes = await listarPorPropiedad(db, d.propiedad_id);
      if (!puedeAsignarInquilino(existentes)) throw new Error(ERROR_OCUPADA);
    }
    const r = await db.runAsync(
      `INSERT INTO inquilinos (propiedad_id, nombre, telefono, dia_cobro, fecha_ingreso, garantia, fin_contrato)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      d.propiedad_id,
      d.nombre,
      d.telefono,
      d.dia_cobro,
      d.fecha_ingreso,
      d.garantia,
      d.fin_contrato,
    );
    id = r.lastInsertRowId;
  });
  return id;
}

export async function actualizarInquilino(db: SQLiteDatabase, id: number, d: NuevoInquilino): Promise<void> {
  await db.runAsync(
    `UPDATE inquilinos SET nombre = ?, telefono = ?, dia_cobro = ?, fecha_ingreso = ?, garantia = ?, fin_contrato = ?
     WHERE id = ?`,
    d.nombre,
    d.telefono,
    d.dia_cobro,
    d.fecha_ingreso,
    d.garantia,
    d.fin_contrato,
    id,
  );
}

/** Baja lógica (RN-08): conserva el historial y libera la propiedad. */
/** Baja del contrato (RN-08) registrando qué pasó con la garantía (RP-02). */
export async function darDeBaja(
  db: SQLiteDatabase,
  id: number,
  fecha: string,
  garantia: { devuelta: number; nota: string | null } = { devuelta: 0, nota: null },
): Promise<void> {
  await db.runAsync(
    'UPDATE inquilinos SET fecha_baja = ?, garantia_devuelta = ?, garantia_nota = ? WHERE id = ? AND fecha_baja IS NULL',
    fecha,
    garantia.devuelta,
    garantia.nota,
    id,
  );
}

export type InquilinoConPropiedad = Inquilino & { propiedad: string | null; tipo: string | null; pagos: number };

/** Todos los inquilinos con su propiedad y cuántos pagos tienen (vigentes primero). */
export async function listarInquilinos(db: SQLiteDatabase): Promise<InquilinoConPropiedad[]> {
  return db.getAllAsync<InquilinoConPropiedad>(
    `SELECT i.*, p.nombre AS propiedad, p.tipo, (SELECT COUNT(*) FROM pagos g WHERE g.inquilino_id = i.id) AS pagos
     FROM inquilinos i LEFT JOIN propiedades p ON p.id = i.propiedad_id
     ORDER BY i.fecha_baja IS NOT NULL, i.nombre`,
  );
}

export const ERROR_CON_PAGOS = 'Este inquilino tiene pagos registrados: dalo de baja para conservar su historial';

/** RN-08: solo se borra un inquilino sin pagos; con pagos se da de baja. */
export const ERROR_CON_ACTA = 'Tiene un acta firmada: no se puede borrar. Dalo de baja para conservarla.';

export async function eliminarInquilino(db: SQLiteDatabase, id: number): Promise<void> {
  const f = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM pagos WHERE inquilino_id = ?', id);
  if ((f?.n ?? 0) > 0) throw new Error(ERROR_CON_PAGOS);
  const a = await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM actas WHERE inquilino_id = ? AND firmada IS NOT NULL', id);
  if ((a?.n ?? 0) > 0) throw new Error(ERROR_CON_ACTA);
  await db.runAsync('DELETE FROM inquilinos WHERE id = ?', id);
}
