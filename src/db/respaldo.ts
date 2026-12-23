import type { SQLiteDatabase } from 'expo-sqlite';

import { COLUMNAS, crearRespaldo, TABLAS_RESPALDO, type Fila, type Respaldo } from '../lib/respaldo';
import { TRIGGERS_ACTAS } from './schema';

/** «actas_firmas» no es una tabla: guarda qué actas estaban firmadas y se aplica al final. */
const FIRMAS = 'actas_firmas';
const TABLAS = TABLAS_RESPALDO.filter((t) => t !== FIRMAS);

/** Lee todas las tablas de alquiler para el respaldo. */
export async function exportarDatos(db: SQLiteDatabase): Promise<Respaldo> {
  const tablas: Record<string, Fila[]> = {};
  for (const t of TABLAS) {
    tablas[t] = await db.getAllAsync<Fila>(`SELECT ${COLUMNAS[t].join(', ')} FROM ${t}`);
  }
  tablas[FIRMAS] = await db.getAllAsync<Fila>('SELECT id, firmada FROM actas WHERE firmada IS NOT NULL');
  return crearRespaldo(tablas);
}

/** Reemplaza todos los datos por los del respaldo, en una sola transacción (o nada). */
export async function restaurarDatos(db: SQLiteDatabase, r: Respaldo): Promise<void> {
  await db.withTransactionAsync(async () => {
    // Las actas firmadas no se pueden tocar: los triggers se quitan solo durante la restauración.
    await db.execAsync('DROP TRIGGER IF EXISTS acta_firmada_no_cambia; DROP TRIGGER IF EXISTS acta_firmada_sin_fotos_nuevas; DROP TRIGGER IF EXISTS acta_firmada_sin_borrar_fotos;');
    // Se borra de hijos a padres y se inserta de padres a hijos.
    for (const t of [...TABLAS].reverse()) await db.runAsync(`DELETE FROM ${t}`);
    for (const t of TABLAS) {
      const cols = COLUMNAS[t];
      const sql = `INSERT INTO ${t} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`;
      for (const f of r.tablas[t] ?? []) await db.runAsync(sql, ...cols.map((c) => f[c] ?? null));
    }
    for (const f of r.tablas[FIRMAS] ?? []) await db.runAsync('UPDATE actas SET firmada = ? WHERE id = ?', f.firmada ?? null, f.id ?? null);
    await db.execAsync(TRIGGERS_ACTAS);
  });
}
