/** Base SQLite en memoria (node:sqlite) con lo mínimo de la API de expo-sqlite, para probar la capa de datos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { MIGRACIONES } from '../schema';

type Sentencia = { run: (...a: unknown[]) => { lastInsertRowid: number | bigint; changes: number | bigint }; get: (...a: unknown[]) => unknown; all: (...a: unknown[]) => unknown[] };
const { DatabaseSync } = jest.requireActual('node:sqlite') as {
  DatabaseSync: new (f: string) => { exec: (s: string) => void; prepare: (s: string) => Sentencia };
};

export function basePrueba(): SQLiteDatabase {
  const d = new DatabaseSync(':memory:');
  d.exec('PRAGMA foreign_keys = ON;');
  for (const m of MIGRACIONES) d.exec(m);
  const db = {
    execAsync: async (s: string) => d.exec(s),
    runAsync: async (s: string, ...a: unknown[]) => {
      const r = d.prepare(s).run(...a);
      return { lastInsertRowId: Number(r.lastInsertRowid), changes: Number(r.changes) };
    },
    getFirstAsync: async (s: string, ...a: unknown[]) => d.prepare(s).get(...a) ?? null,
    getAllAsync: async (s: string, ...a: unknown[]) => d.prepare(s).all(...a),
    withTransactionAsync: async (fn: () => Promise<void>) => {
      d.exec('BEGIN');
      try {
        await fn();
        d.exec('COMMIT');
      } catch (e) {
        d.exec('ROLLBACK');
        throw e;
      }
    },
  };
  return db as unknown as SQLiteDatabase;
}
