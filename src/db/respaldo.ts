import type { SQLiteDatabase } from 'expo-sqlite';

import { COLUMNAS, crearRespaldo, TABLAS_RESPALDO, type Fila, type Respaldo } from '../lib/respaldo';

/** Lee todas las tablas de alquiler para el respaldo. */
export async function exportarDatos(db: SQLiteDatabase): Promise<Respaldo> {
  const tablas: Record<string, Fila[]> = {};
  for (const t of TABLAS_RESPALDO) {
    tablas[t] = await db.getAllAsync<Fila>(`SELECT ${COLUMNAS[t].join(', ')} FROM ${t}`);
  }
  return crearRespaldo(tablas);
}

/** Reemplaza todos los datos por los del respaldo, en una sola transacción (o nada). */
export async function restaurarDatos(db: SQLiteDatabase, r: Respaldo): Promise<void> {
  await db.withTransactionAsync(async () => {
    // Se borra de hijos a padres y se inserta de padres a hijos.
    for (const t of [...TABLAS_RESPALDO].reverse()) await db.runAsync(`DELETE FROM ${t}`);
    for (const t of TABLAS_RESPALDO) {
      const cols = COLUMNAS[t];
      const sql = `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
      for (const f of r.tablas[t] ?? []) await db.runAsync(sql, ...cols.map((c) => f[c] ?? null));
    }
  });
}
