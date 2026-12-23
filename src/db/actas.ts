import type { SQLiteDatabase } from 'expo-sqlite';

import type { Acta, FotoActa, TipoActa } from '../lib/actas';
import { hoyISO } from '../lib/format';
import { marcaDeTiempo } from './reclamos';

export async function listarActas(db: SQLiteDatabase, inquilinoId: number): Promise<Acta[]> {
  return db.getAllAsync<Acta>('SELECT * FROM actas WHERE inquilino_id = ? ORDER BY tipo DESC', inquilinoId);
}

export async function obtenerActa(db: SQLiteDatabase, inquilinoId: number, tipo: TipoActa): Promise<Acta | null> {
  return db.getFirstAsync<Acta>('SELECT * FROM actas WHERE inquilino_id = ? AND tipo = ?', inquilinoId, tipo);
}

/** Crea el acta si no existe (una de entrega y una de devolución por contrato). */
export async function abrirActa(db: SQLiteDatabase, inquilinoId: number, tipo: TipoActa): Promise<Acta> {
  await db.runAsync('INSERT OR IGNORE INTO actas (inquilino_id, tipo, fecha) VALUES (?, ?, ?)', inquilinoId, tipo, hoyISO());
  return (await obtenerActa(db, inquilinoId, tipo))!;
}

export async function listarFotos(db: SQLiteDatabase, actaId: number): Promise<FotoActa[]> {
  return db.getAllAsync<FotoActa>('SELECT * FROM acta_fotos WHERE acta_id = ? ORDER BY id', actaId);
}

export async function agregarFoto(db: SQLiteDatabase, actaId: number, ambiente: string, uri: string): Promise<void> {
  await db.runAsync('INSERT INTO acta_fotos (acta_id, ambiente, uri, creado) VALUES (?, ?, ?, ?)', actaId, ambiente, uri, marcaDeTiempo());
}

export async function quitarFoto(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM acta_fotos WHERE id = ?', id);
}

export async function guardarNotaActa(db: SQLiteDatabase, actaId: number, nota: string): Promise<void> {
  await db.runAsync('UPDATE actas SET nota = ? WHERE id = ?', nota.trim() || null, actaId);
}

/** Firma el acta: desde ahí la base no deja cambiarla (RP-03). */
export async function firmarActa(db: SQLiteDatabase, actaId: number): Promise<void> {
  await db.runAsync('UPDATE actas SET firmada = ? WHERE id = ? AND firmada IS NULL', marcaDeTiempo(), actaId);
}
