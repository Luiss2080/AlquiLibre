import { useSyncExternalStore } from 'react';

import { guardarPerfil, leerPerfil, type Perfil } from '../db/cuentas';

/** Perfil (foto o color) de la cuenta con sesión abierta, compartido por todas las pantallas. */
let actual: Perfil = { foto: null, color: null };
let cuenta: number | null = null;
const oyentes = new Set<() => void>();
const avisar = () => oyentes.forEach((o) => o());

export async function cargarPerfil(cuentaId: number): Promise<void> {
  if (cuenta === cuentaId) return;
  cuenta = cuentaId;
  actual = await leerPerfil(cuentaId).catch(() => ({ foto: null, color: null }));
  avisar();
}

export async function actualizarPerfil(cuentaId: number, p: Perfil): Promise<void> {
  await guardarPerfil(cuentaId, p);
  cuenta = cuentaId;
  actual = p;
  avisar();
}

export function olvidarPerfil() {
  cuenta = null;
  actual = { foto: null, color: null };
  avisar();
}

export function usePerfil(): Perfil {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => actual,
    () => actual,
  );
}

/** Colores para el avatar sin foto. */
export const COLORES_AVATAR = ['#2563EB', '#0EA5E9', '#10B981', '#F59E0B', '#DC2626', '#7C3AED', '#DB2777', '#0F172A'];
