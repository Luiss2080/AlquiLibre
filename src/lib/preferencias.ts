import { useSyncExternalStore } from 'react';

import { guardar, leer } from './almacen';

/** Preferencias de este equipo (no de la cuenta): se guardan en el almacén local. */
export interface Preferencias {
  /** Apaga las animaciones de la app aunque el sistema no lo pida. */
  reducirMovimiento: boolean;
  /** Muestra «Bs •••» en lugar de los montos del inicio (privacidad en público). */
  ocultarMontos: boolean;
  /** Ya vio la bienvenida de 3 pasos. */
  bienvenidaVista: boolean;
}

export const PREFERENCIAS_INICIALES: Preferencias = { reducirMovimiento: false, ocultarMontos: false, bienvenidaVista: false };

const CLAVE = 'alquilibre_preferencias';

let actuales: Preferencias = PREFERENCIAS_INICIALES;
let cargadas = false;
const oyentes = new Set<() => void>();

/** Mezcla lo guardado con los valores iniciales (si falta una clave o el JSON está roto, usa el inicial). */
export function leerPreferencias(crudo: string | null): Preferencias {
  if (!crudo) return PREFERENCIAS_INICIALES;
  try {
    const p = JSON.parse(crudo) as Partial<Preferencias>;
    return {
      reducirMovimiento: p.reducirMovimiento === true,
      ocultarMontos: p.ocultarMontos === true,
      bienvenidaVista: p.bienvenidaVista === true,
    };
  } catch {
    return PREFERENCIAS_INICIALES;
  }
}

/** Carga las preferencias una vez al abrir la app. */
export async function cargarPreferencias(): Promise<Preferencias> {
  if (!cargadas) {
    actuales = leerPreferencias(await leer(CLAVE).catch(() => null));
    cargadas = true;
    oyentes.forEach((o) => o());
  }
  return actuales;
}

export async function cambiarPreferencia<K extends keyof Preferencias>(clave: K, valor: Preferencias[K]): Promise<void> {
  actuales = { ...actuales, [clave]: valor };
  oyentes.forEach((o) => o());
  await guardar(CLAVE, JSON.stringify(actuales)).catch(() => undefined);
}

export const preferenciasActuales = () => actuales;

/** Preferencias reactivas: la pantalla se vuelve a pintar cuando cambian. */
export function usePreferencias(): Preferencias {
  return useSyncExternalStore(
    (o) => {
      oyentes.add(o);
      return () => oyentes.delete(o);
    },
    () => actuales,
    () => actuales,
  );
}
