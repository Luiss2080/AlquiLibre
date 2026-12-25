import { useSyncExternalStore } from 'react';

import { borrar, guardar, leer } from './almacen';
import { puede, type Accion, type Rol } from './roles';

export interface Sesion {
  cuentaId: number;
  usuario: string;
  nombre: string;
  rol: Rol;
  /** Archivo SQLite con los alquileres del titular. */
  base: string;
  /** Nombre del dueño (para el encargado es su titular). */
  titular: string;
}

const CLAVE_RECORDAR = 'alquilibre_sesion_recordada';

let actual: Sesion | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export const sesionActual = () => actual;

export function abrirSesion(s: Sesion) {
  actual = s;
  avisar();
}

export async function cerrarSesion() {
  actual = null;
  await borrar(CLAVE_RECORDAR);
  avisar();
}

/** «Recordarme»: guarda solo el id de la cuenta, nunca la contraseña. */
export async function recordarCuenta(cuentaId: number | null) {
  if (cuentaId === null) await borrar(CLAVE_RECORDAR);
  else await guardar(CLAVE_RECORDAR, String(cuentaId));
}

export async function cuentaRecordada(): Promise<number | null> {
  const v = await leer(CLAVE_RECORDAR).catch(() => null);
  return v ? Number(v) : null;
}

/** Sesión actual reactiva (se actualiza al iniciar o cerrar sesión). */
export function useSesion(): Sesion | null {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => actual,
    () => actual,
  );
}

/** ¿La sesión actual puede hacer esta acción? */
export function usePermiso(accion: Accion): boolean {
  const s = useSesion();
  return s ? puede(s.rol, accion) : false;
}
