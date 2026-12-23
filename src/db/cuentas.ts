import * as Crypto from 'expo-crypto';
import { openDatabaseAsync, type SQLiteDatabase } from 'expo-sqlite';

import { borrar, leer } from '../lib/almacen';
import { aHex, codigoDesdeBytes, derivarHash, normalizarCodigo } from '../lib/cuenta';
import { hoyISO } from '../lib/format';
import type { Rol } from '../lib/roles';
import type { Sesion } from '../lib/sesion';
import { BASE_DEMO_CON_DATOS } from './demo';
import { DB_NAME } from './index';

/**
 * Cuentas locales (sin servidor). Viven en su propia base; los alquileres de cada
 * dueño van en otra base (`base`), y el encargado trabaja sobre la de su dueño.
 */
export const BASE_CUENTAS = 'alquilibre-cuentas.db';

const MIGRACIONES_CUENTAS = [
  `CREATE TABLE cuentas (
     id INTEGER PRIMARY KEY AUTOINCREMENT,
     usuario TEXT NOT NULL UNIQUE COLLATE NOCASE,
     nombre TEXT NOT NULL,
     rol TEXT NOT NULL CHECK (rol IN ('duenio', 'encargado')),
     titular_id INTEGER REFERENCES cuentas(id) ON DELETE CASCADE,
     base TEXT NOT NULL,
     sal TEXT NOT NULL,
     hash TEXT NOT NULL,
     sal_codigo TEXT,
     hash_codigo TEXT,
     creada TEXT NOT NULL
   );`,
  // 2: perfil de cada cuenta (foto en base64 o color del avatar). IF NOT EXISTS: se puede reintentar.
  `CREATE TABLE IF NOT EXISTS perfiles (
     cuenta_id INTEGER PRIMARY KEY REFERENCES cuentas(id) ON DELETE CASCADE,
     foto TEXT,
     color TEXT
   );`,
];

export interface Cuenta {
  id: number;
  usuario: string;
  nombre: string;
  rol: Rol;
  titular_id: number | null;
  base: string;
  creada: string;
}

interface FilaCuenta extends Cuenta {
  sal: string;
  hash: string;
  sal_codigo: string | null;
  hash_codigo: string | null;
}

const sha256 = (texto: string) => Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, texto);
const nuevaSal = () => aHex(Crypto.getRandomBytes(16));
// Fecha local (no UTC): en Bolivia la noche ya es «mañana» en UTC.
const hoy = () => hoyISO();

let abierta: Promise<SQLiteDatabase> | null = null;

/** Abre (una sola vez) la base de cuentas y aplica sus migraciones. */
export function baseCuentas(): Promise<SQLiteDatabase> {
  if (!abierta) {
    abierta = (async () => {
      const db = await openDatabaseAsync(BASE_CUENTAS);
      await db.execAsync('PRAGMA foreign_keys = ON;');
      const v = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
      for (let i = v; i < MIGRACIONES_CUENTAS.length; i++) {
        await db.withTransactionAsync(async () => {
          const ya = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version'))?.user_version ?? 0;
          if (ya > i) return;
          await db.execAsync(MIGRACIONES_CUENTAS[i]);
          await db.execAsync(`PRAGMA user_version = ${i + 1}`);
        });
      }
      await importarCuentaAntigua(db);
      return db;
    })();
    abierta.catch(() => (abierta = null));
  }
  return abierta;
}

/**
 * Versión 1.0 guardaba una sola cuenta en el almacén seguro (texto plano) y los datos
 * en `alquilibre.db`. Se importa como dueño de esa base y se borra la copia vieja.
 */
async function importarCuentaAntigua(db: SQLiteDatabase) {
  const crudo = await leer('alquilibre_cuenta').catch(() => null);
  if (!crudo) return;
  try {
    const { usuario, clave } = JSON.parse(crudo) as { usuario: string; clave: string };
    const existe = await db.getFirstAsync('SELECT id FROM cuentas WHERE usuario = ?', usuario);
    if (!existe) await insertar(db, { usuario, nombre: usuario, rol: 'duenio', titular_id: null, base: DB_NAME, clave });
  } finally {
    await borrar('alquilibre_cuenta').catch(() => undefined);
    await borrar('alquilibre_recordar').catch(() => undefined);
  }
}

type NuevaCuenta = { usuario: string; nombre: string; rol: Rol; titular_id: number | null; base: string; clave: string; codigo?: string };

async function insertar(db: SQLiteDatabase, c: NuevaCuenta): Promise<number> {
  const sal = nuevaSal();
  const hash = await derivarHash(sal, c.clave, sha256);
  let salCodigo: string | null = null;
  let hashCodigo: string | null = null;
  if (c.codigo) {
    salCodigo = nuevaSal();
    hashCodigo = await derivarHash(salCodigo, normalizarCodigo(c.codigo), sha256);
  }
  const r = await db.runAsync(
    `INSERT INTO cuentas (usuario, nombre, rol, titular_id, base, sal, hash, sal_codigo, hash_codigo, creada)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    c.usuario.trim(), c.nombre.trim(), c.rol, c.titular_id, c.base, sal, hash, salCodigo, hashCodigo, hoy(),
  );
  return r.lastInsertRowId;
}

export const ERROR_USUARIO_TOMADO = 'Ese usuario ya existe en este teléfono';

async function usuarioLibre(db: SQLiteDatabase, usuario: string) {
  const f = await db.getFirstAsync('SELECT id FROM cuentas WHERE usuario = ?', usuario.trim());
  if (f) throw new Error(ERROR_USUARIO_TOMADO);
}

/** Crea un dueño con su propia base de alquileres. Devuelve la cuenta y el código de recuperación. */
export async function crearDuenio(d: { usuario: string; nombre: string; clave: string }): Promise<{ cuenta: Cuenta; codigo: string }> {
  const db = await baseCuentas();
  await usuarioLibre(db, d.usuario);
  const codigo = codigoDesdeBytes(Crypto.getRandomBytes(8));
  const base = `alquilibre-${aHex(Crypto.getRandomBytes(6))}.db`;
  const id = await insertar(db, { ...d, rol: 'duenio', titular_id: null, base, codigo });
  return { cuenta: (await obtenerCuenta(id))!, codigo };
}

/** El dueño agrega un encargado de cobros que trabaja sobre sus mismos datos. */
export async function crearEncargado(titularId: number, d: { usuario: string; nombre: string; clave: string }): Promise<Cuenta> {
  const db = await baseCuentas();
  await usuarioLibre(db, d.usuario);
  const titular = await obtenerCuenta(titularId);
  if (!titular || titular.rol !== 'duenio') throw new Error('Solo un dueño puede agregar encargados');
  const id = await insertar(db, { ...d, rol: 'encargado', titular_id: titularId, base: titular.base });
  return (await obtenerCuenta(id))!;
}

export async function obtenerCuenta(id: number): Promise<Cuenta | null> {
  const db = await baseCuentas();
  return db.getFirstAsync<Cuenta>('SELECT id, usuario, nombre, rol, titular_id, base, creada FROM cuentas WHERE id = ?', id);
}

export async function listarEncargados(titularId: number): Promise<Cuenta[]> {
  const db = await baseCuentas();
  return db.getAllAsync<Cuenta>(
    "SELECT id, usuario, nombre, rol, titular_id, base, creada FROM cuentas WHERE titular_id = ? AND rol = 'encargado' ORDER BY nombre",
    titularId,
  );
}

export async function eliminarEncargado(titularId: number, id: number): Promise<void> {
  const db = await baseCuentas();
  await db.runAsync("DELETE FROM cuentas WHERE id = ? AND titular_id = ? AND rol = 'encargado'", id, titularId);
}

export async function hayCuentas(): Promise<boolean> {
  const db = await baseCuentas();
  return ((await db.getFirstAsync<{ n: number }>('SELECT COUNT(*) AS n FROM cuentas'))?.n ?? 0) > 0;
}

/** Usuario y contraseña correctos → cuenta; si no, null (sin decir cuál falló). */
export async function verificar(usuario: string, clave: string): Promise<Cuenta | null> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<FilaCuenta>('SELECT * FROM cuentas WHERE usuario = ?', usuario.trim());
  if (!f) return null;
  return (await derivarHash(f.sal, clave, sha256)) === f.hash ? sinSecretos(f) : null;
}

function sinSecretos(f: FilaCuenta): Cuenta {
  return { id: f.id, usuario: f.usuario, nombre: f.nombre, rol: f.rol, titular_id: f.titular_id, base: f.base, creada: f.creada };
}

export async function cambiarClave(id: number, actual: string, nueva: string): Promise<boolean> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<FilaCuenta>('SELECT * FROM cuentas WHERE id = ?', id);
  if (!f || (await derivarHash(f.sal, actual, sha256)) !== f.hash) return false;
  const sal = nuevaSal();
  await db.runAsync('UPDATE cuentas SET sal = ?, hash = ? WHERE id = ?', sal, await derivarHash(sal, nueva, sha256), id);
  return true;
}

/** El dueño pone una contraseña nueva a su encargado (por ejemplo si la olvidó). */
export async function restablecerClaveEncargado(titularId: number, id: number, nueva: string): Promise<void> {
  const db = await baseCuentas();
  const sal = nuevaSal();
  await db.runAsync(
    "UPDATE cuentas SET sal = ?, hash = ? WHERE id = ? AND titular_id = ? AND rol = 'encargado'",
    sal, await derivarHash(sal, nueva, sha256), id, titularId,
  );
}

export type ResultadoRecuperar = 'ok' | 'sin-cuenta' | 'sin-codigo' | 'codigo-incorrecto';

/** «¿Olvidaste tu contraseña?» sin servidor: el dueño usa el código que recibió al crear la cuenta. */
export async function recuperarConCodigo(usuario: string, codigo: string, nueva: string): Promise<ResultadoRecuperar> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<FilaCuenta>('SELECT * FROM cuentas WHERE usuario = ?', usuario.trim());
  if (!f) return 'sin-cuenta';
  if (!f.sal_codigo || !f.hash_codigo) return 'sin-codigo';
  if ((await derivarHash(f.sal_codigo, normalizarCodigo(codigo), sha256)) !== f.hash_codigo) return 'codigo-incorrecto';
  const sal = nuevaSal();
  await db.runAsync('UPDATE cuentas SET sal = ?, hash = ? WHERE id = ?', sal, await derivarHash(sal, nueva, sha256), f.id);
  return 'ok';
}

export interface Perfil {
  /** data:image/jpeg;base64,… o null. */
  foto: string | null;
  /** Color del avatar cuando no hay foto (hex). */
  color: string | null;
}

export async function leerPerfil(cuentaId: number): Promise<Perfil> {
  const db = await baseCuentas();
  const f = await db.getFirstAsync<Perfil>('SELECT foto, color FROM perfiles WHERE cuenta_id = ?', cuentaId);
  return { foto: f?.foto ?? null, color: f?.color ?? null };
}

export async function guardarPerfil(cuentaId: number, p: Perfil): Promise<void> {
  const db = await baseCuentas();
  await db.runAsync(
    'INSERT INTO perfiles (cuenta_id, foto, color) VALUES (?, ?, ?) ON CONFLICT(cuenta_id) DO UPDATE SET foto = excluded.foto, color = excluded.color',
    cuentaId, p.foto, p.color,
  );
}

/** Cambia el nombre visible de la cuenta (el usuario para entrar no cambia). */
export async function cambiarNombre(cuentaId: number, nombre: string): Promise<void> {
  const limpio = nombre.trim();
  if (limpio.length < 2) throw new Error('Escribe tu nombre (al menos 2 letras)');
  const db = await baseCuentas();
  await db.runAsync('UPDATE cuentas SET nombre = ? WHERE id = ?', limpio, cuentaId);
}

/** Datos de sesión de una cuenta (para el encargado, el titular es su dueño). */
export async function sesionDe(c: Cuenta): Promise<Sesion> {
  const titular = c.titular_id ? await obtenerCuenta(c.titular_id) : c;
  return { cuentaId: c.id, usuario: c.usuario, nombre: c.nombre, rol: c.rol, base: c.base, titular: titular?.nombre ?? c.nombre };
}

/** Cuentas de demostración (solo en desarrollo). Ver docs/CREDENCIALES.md. */
export const DEMO = {
  duenia: { usuario: 'duena', nombre: 'Rosa Méndez', clave: 'alquiler123', codigo: 'ROSA-2026', base: BASE_DEMO_CON_DATOS },
  encargado: { usuario: 'cobrador', nombre: 'Mario Quispe', clave: 'cobros123' },
  nuevo: { usuario: 'nuevo', nombre: 'Daniel Rocha', clave: 'nuevo123', codigo: 'NUEV-2026', base: 'alquilibre-demo-nuevo.db' },
} as const;

export { BASE_DEMO_CON_DATOS };

/** Siembra las cuentas de demostración si faltan (no toca las que ya existen). */
export async function sembrarCuentasDemo(): Promise<void> {
  const db = await baseCuentas();
  const id = async (u: string) => (await db.getFirstAsync<{ id: number }>('SELECT id FROM cuentas WHERE usuario = ?', u))?.id ?? null;
  // El encargado de prueba nace junto con la dueña: si ella lo quita del equipo, no vuelve a
  // aparecer en el siguiente inicio de sesión (así «Quitar del equipo» se puede probar).
  if ((await id(DEMO.duenia.usuario)) === null) {
    const duenia = await insertar(db, { ...DEMO.duenia, rol: 'duenio', titular_id: null });
    if ((await id(DEMO.encargado.usuario)) === null) {
      await insertar(db, { ...DEMO.encargado, rol: 'encargado', titular_id: duenia, base: DEMO.duenia.base });
    }
  }
  if ((await id(DEMO.nuevo.usuario)) === null) {
    await insertar(db, { ...DEMO.nuevo, rol: 'duenio', titular_id: null });
  }
}
