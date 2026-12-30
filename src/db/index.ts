import type { SQLiteDatabase } from 'expo-sqlite';

import { BASE_DEMO_CON_DATOS, sembrarDatosDemo } from './demo';
import { aplicarCambiosDeAlquiler } from './propiedades';
import { MIGRACIONES } from './schema';
import { MODO_DEMO } from '../modoDemo';

export const DB_NAME = 'alquilibre.db';

const enCurso = new Map<string, Promise<void>>();

/**
 * Crea o actualiza la base local según el número de versión guardado en el archivo.
 * Nunca corre dos veces en paralelo sobre la misma base (por ejemplo, si React monta
 * el proveedor dos veces): la segunda llamada espera a la primera.
 */
export function migrarBaseDeDatos(db: SQLiteDatabase): Promise<void> {
  const clave = db.databasePath || 'memoria';
  const previa = enCurso.get(clave) ?? Promise.resolve();
  const esta = previa.catch(() => undefined).then(() => migrar(db));
  enCurso.set(clave, esta);
  esta.finally(() => {
    if (enCurso.get(clave) === esta) enCurso.delete(clave);
  }).catch(() => undefined);
  return esta;
}

async function migrar(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const version = async () => (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;

  for (let i = await version(); i < MIGRACIONES.length; i++) {
    await db.withTransactionAsync(async () => {
      // Se vuelve a leer dentro de la transacción: si otra conexión ya la aplicó, se salta.
      if ((await version()) > i) return;
      await db.execAsync(MIGRACIONES[i]);
      await db.execAsync(`PRAGMA user_version = ${i + 1}`);
    });
  }

  // Cambios de alquiler programados que ya entraron en vigor (también se revisa en Inicio y Morosos).
  await aplicarCambiosDeAlquiler(db);

  // Datos de demostración solo en la base de la cuenta «Dueña» y solo en modo demostración.
  if (MODO_DEMO && db.databasePath?.endsWith(BASE_DEMO_CON_DATOS)) await sembrarDatosDemo(db);
}
