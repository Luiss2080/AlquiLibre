/** Cambio de alquiler a mitad de contrato con las funciones reales de la capa de datos. */
import type { SQLiteDatabase } from 'expo-sqlite';

import { actualizarPropiedad, aplicarCambiosDeAlquiler, obtenerPropiedad } from '../propiedades';
import { MIGRACIONES } from '../schema';

type Sentencia = { run: (...a: unknown[]) => unknown; get: (...a: unknown[]) => unknown; all: (...a: unknown[]) => unknown[] };
const { DatabaseSync } = jest.requireActual('node:sqlite') as {
  DatabaseSync: new (f: string) => { exec: (s: string) => void; prepare: (s: string) => Sentencia };
};

/** Lo mínimo de la API de expo-sqlite que usan estas funciones. */
function base(): SQLiteDatabase {
  const d = new DatabaseSync(':memory:');
  for (const m of MIGRACIONES) d.exec(m);
  const db = {
    execAsync: async (s: string) => d.exec(s),
    runAsync: async (s: string, ...a: unknown[]) => d.prepare(s).run(...a),
    getFirstAsync: async (s: string, ...a: unknown[]) => d.prepare(s).get(...a) ?? null,
    getAllAsync: async (s: string, ...a: unknown[]) => d.prepare(s).all(...a),
  };
  return db as unknown as SQLiteDatabase;
}

const datos = (monto: number) => ({ nombre: 'Depto 3B', direccion: null, monto_mensual: monto, tipo: 'departamento' });

describe('cambio de alquiler en la base', () => {
  it('ocupada: programa el nuevo monto y se aplica al empezar el próximo mes', async () => {
    const db = base();
    await db.runAsync("INSERT INTO propiedades (nombre, monto_mensual) VALUES ('Depto 3B', 2800)");
    await db.runAsync("INSERT INTO inquilinos (propiedad_id, nombre) VALUES (1, 'Carla')");
    await actualizarPropiedad(db, 1, datos(3000), new Date(2026, 11, 23));
    expect(await obtenerPropiedad(db, 1)).toEqual(expect.objectContaining({ monto_mensual: 2800, monto_nuevo: 3000, monto_desde: '2027-01' }));
    await aplicarCambiosDeAlquiler(db, new Date(2026, 11, 31));
    expect((await obtenerPropiedad(db, 1))?.monto_mensual).toBe(2800);
    await aplicarCambiosDeAlquiler(db, new Date(2027, 0, 1));
    expect(await obtenerPropiedad(db, 1)).toEqual(expect.objectContaining({ monto_mensual: 3000, monto_nuevo: null, monto_desde: null }));
  });

  it('libre: cambia en el acto', async () => {
    const db = base();
    await db.runAsync("INSERT INTO propiedades (nombre, monto_mensual) VALUES ('Depto 3B', 2800)");
    await actualizarPropiedad(db, 1, datos(3000), new Date(2026, 11, 23));
    expect(await obtenerPropiedad(db, 1)).toEqual(expect.objectContaining({ monto_mensual: 3000, monto_nuevo: null }));
  });
});
