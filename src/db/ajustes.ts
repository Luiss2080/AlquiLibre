import type { SQLiteDatabase } from 'expo-sqlite';

import { PLANTILLA_POR_DEFECTO } from '../lib/avisos';

export async function leerAjuste(db: SQLiteDatabase, clave: string): Promise<string | null> {
  const f = await db.getFirstAsync<{ valor: string }>('SELECT valor FROM ajustes WHERE clave = ?', clave);
  return f?.valor ?? null;
}

export async function guardarAjuste(db: SQLiteDatabase, clave: string, valor: string): Promise<void> {
  await db.runAsync('INSERT INTO ajustes (clave, valor) VALUES (?, ?) ON CONFLICT(clave) DO UPDATE SET valor = excluded.valor', clave, valor);
}

export const CLAVE_PLANTILLA = 'plantilla_mensaje';
export const CLAVE_AVISOS = 'avisos_activos';

export async function leerPlantilla(db: SQLiteDatabase): Promise<string> {
  return (await leerAjuste(db, CLAVE_PLANTILLA)) ?? PLANTILLA_POR_DEFECTO;
}

export async function avisosActivos(db: SQLiteDatabase): Promise<boolean> {
  return (await leerAjuste(db, CLAVE_AVISOS)) !== '0';
}

export const CLAVES_DUENIO = { nombre: 'duenio_nombre', telefono: 'duenio_telefono', ci: 'duenio_ci' } as const;

/** Datos del propietario que aparecen en los recibos. */
export async function leerDatosDuenio(db: SQLiteDatabase): Promise<{ nombre: string; telefono: string; ci: string }> {
  return {
    nombre: (await leerAjuste(db, CLAVES_DUENIO.nombre)) ?? '',
    telefono: (await leerAjuste(db, CLAVES_DUENIO.telefono)) ?? '',
    ci: (await leerAjuste(db, CLAVES_DUENIO.ci)) ?? '',
  };
}

export async function guardarDatosDuenio(db: SQLiteDatabase, d: { nombre: string; telefono: string; ci: string }): Promise<void> {
  await guardarAjuste(db, CLAVES_DUENIO.nombre, d.nombre.trim());
  await guardarAjuste(db, CLAVES_DUENIO.telefono, d.telefono.trim());
  await guardarAjuste(db, CLAVES_DUENIO.ci, d.ci.trim());
}
