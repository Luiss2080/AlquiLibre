import type { SQLiteDatabase } from 'expo-sqlite';

export type TipoFavorito = 'propiedad' | 'inquilino';

export async function esFavorito(db: SQLiteDatabase, tipo: TipoFavorito, id: number): Promise<boolean> {
  return !!(await db.getFirstAsync('SELECT 1 FROM favoritos WHERE tipo = ? AND ref_id = ?', tipo, id));
}

/** Marca o desmarca; devuelve el estado nuevo. */
export async function alternarFavorito(db: SQLiteDatabase, tipo: TipoFavorito, id: number): Promise<boolean> {
  if (await esFavorito(db, tipo, id)) {
    await db.runAsync('DELETE FROM favoritos WHERE tipo = ? AND ref_id = ?', tipo, id);
    return false;
  }
  await db.runAsync('INSERT OR IGNORE INTO favoritos (tipo, ref_id, creado) VALUES (?, ?, ?)', tipo, id, new Date().toISOString());
  return true;
}

export interface Favorito {
  tipo: TipoFavorito;
  id: number;
  nombre: string;
  detalle: string | null;
  imagen: string | null;
}

/** Favoritos que todavía existen (si se borró la propiedad o el inquilino, no aparecen). */
export async function listarFavoritos(db: SQLiteDatabase): Promise<Favorito[]> {
  return db.getAllAsync<Favorito>(
    `SELECT 'propiedad' AS tipo, p.id, p.nombre, p.direccion AS detalle, p.tipo AS imagen, f.creado
       FROM favoritos f JOIN propiedades p ON p.id = f.ref_id WHERE f.tipo = 'propiedad'
     UNION ALL
     SELECT 'inquilino' AS tipo, i.id, i.nombre, p.nombre AS detalle, p.tipo AS imagen, f.creado
       FROM favoritos f JOIN inquilinos i ON i.id = f.ref_id LEFT JOIN propiedades p ON p.id = i.propiedad_id WHERE f.tipo = 'inquilino'
     ORDER BY creado DESC`,
  );
}

export async function quitarFavorito(db: SQLiteDatabase, tipo: TipoFavorito, id: number): Promise<void> {
  await db.runAsync('DELETE FROM favoritos WHERE tipo = ? AND ref_id = ?', tipo, id);
}
