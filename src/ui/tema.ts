import { useColorScheme } from 'nativewind';
import { createContext, useContext } from 'react';

import { colores as base } from './tokens';

/**
 * Paletas clara y oscura. Los mismos valores viven como variables CSS en `global.css`
 * (las usan las clases de Tailwind); una prueba revisa que no se desincronicen.
 */
export const PALETA_CLARA = {
  fondo: '#F1F5F9',
  superficie: '#FFFFFF',
  tinta: '#0F172A',
  gris: '#64748B',
  'gris-claro': '#94A3B8',
  linea: '#E2E8F0',
  'celeste-claro': '#E0F2FE',
  'azul-claro': '#DBEAFE',
  'acento-claro': '#D1FAE5',
  'aviso-claro': '#FEF3C7',
  'peligro-claro': '#FEE2E2',
  enlace: '#2563EB',
  'acento-texto': '#047857',
  'aviso-texto': '#92400E',
  'peligro-texto': '#B91C1C',
  'marca-texto': '#1E3A8A',
  suave: '#EFF6FF',
  'exito-suave': '#ECFDF5',
  'exito-borde': '#A7F3D0',
  'texto-2': '#334155',
  apagado: '#CBD5E1',
} as const;

export type ClaveColor = keyof typeof PALETA_CLARA;

export const PALETA_OSCURA: Record<ClaveColor, string> = {
  fondo: '#0B1220',
  superficie: '#162032',
  tinta: '#E2E8F0',
  gris: '#94A3B8',
  'gris-claro': '#64748B',
  linea: '#263449',
  'celeste-claro': '#0C2D48',
  'azul-claro': '#172554',
  'acento-claro': '#064E3B',
  'aviso-claro': '#451A03',
  'peligro-claro': '#450A0A',
  enlace: '#60A5FA',
  'acento-texto': '#34D399',
  'aviso-texto': '#FCD34D',
  'peligro-texto': '#FCA5A5',
  'marca-texto': '#BFDBFE',
  suave: '#13233D',
  'exito-suave': '#0A2E25',
  'exito-borde': '#065F46',
  'texto-2': '#CBD5E1',
  apagado: '#475569',
};

/** "#0F172A" → "15 23 42" (formato de las variables CSS para `rgb(var(--x) / alfa)`). */
export function aCanales(hex: string): string {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

/** Colores para íconos y estilos en JS, con los mismos nombres de `tokens.colores` más los del tema. */
export function paletaJS(oscuro: boolean) {
  const p = oscuro ? PALETA_OSCURA : PALETA_CLARA;
  return {
    ...base,
    fondo: p.fondo,
    tinta: p.tinta,
    gris: p.gris,
    linea: p.linea,
    celesteClaro: p['celeste-claro'],
    azulClaro: p['azul-claro'],
    acentoOscuro: p['acento-texto'],
    avisoOscuro: p['aviso-texto'],
    superficie: p.superficie,
    enlace: p.enlace,
    suave: p.suave,
    exitoSuave: p['exito-suave'],
    peligroSuave: p['peligro-claro'],
    apagado: p.apagado,
    oscuro,
  };
}

export type Paleta = ReturnType<typeof paletaJS>;

const CLARA = paletaJS(false);
const OSCURA = paletaJS(true);

/**
 * Fuerza el tema claro en una parte de la app (el login, cuyas imágenes tienen fondo blanco).
 * Va junto con la clase `tema-claro` de global.css, que hace lo mismo con las clases de Tailwind.
 */
export const SoloClaro = createContext(false);

/** Paleta del tema activo; el componente se vuelve a pintar al cambiar de tema. */
export function useColores(): Paleta {
  const { colorScheme } = useColorScheme();
  const soloClaro = useContext(SoloClaro);
  return colorScheme === 'dark' && !soloClaro ? OSCURA : CLARA;
}
