import type { SQLiteDatabase } from 'expo-sqlite';

import { armarBandeja, type AvisoApp } from '../lib/bandeja';
import { formatearMontoCorto } from '../lib/format';
import { listarCobros } from './pagos';
import { listarReclamos } from './reclamos';

const ahora = () => new Date().toISOString();

/** Bandeja de avisos con su estado de lectura. */
export async function leerBandeja(db: SQLiteDatabase, hoy: Date = new Date()): Promise<{ avisos: AvisoApp[]; leidos: Set<string> }> {
  const [cobros, reclamos, filas] = await Promise.all([
    listarCobros(db, hoy),
    listarReclamos(db),
    db.getAllAsync<{ clave: string }>('SELECT clave FROM avisos_leidos'),
  ]);
  const avisos = armarBandeja(cobros, reclamos, hoy, formatearMontoCorto);
  return { avisos, leidos: new Set(filas.map((f) => f.clave)) };
}

export async function marcarLeido(db: SQLiteDatabase, clave: string): Promise<void> {
  await db.runAsync('INSERT OR IGNORE INTO avisos_leidos (clave, leido) VALUES (?, ?)', clave, ahora());
}

export async function marcarNoLeido(db: SQLiteDatabase, clave: string): Promise<void> {
  await db.runAsync('DELETE FROM avisos_leidos WHERE clave = ?', clave);
}

export async function marcarTodos(db: SQLiteDatabase, claves: string[]): Promise<void> {
  await db.withTransactionAsync(async () => {
    for (const c of claves) await marcarLeido(db, c);
  });
}

/** Solo el número para el globito de la campana del inicio. */
export async function contarNoLeidos(db: SQLiteDatabase): Promise<number> {
  const { avisos, leidos } = await leerBandeja(db);
  return avisos.filter((a) => !leidos.has(a.clave)).length;
}
