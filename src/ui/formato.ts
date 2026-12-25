import { fechaLegible } from '../lib/recibo';

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];

/** «2026-12» → «dic 2026». */
export function periodoCorto(p: string): string {
  const [a, m] = p.split('-').map(Number);
  return `${MESES[m - 1] ?? p} ${a}`;
}

/** «2026-12» → «Diciembre 2026». */
export function periodoLargo(p: string): string {
  const [a, m] = p.split('-').map(Number);
  const mes = MESES_LARGOS[m - 1] ?? p;
  return `${mes.charAt(0).toUpperCase()}${mes.slice(1)} ${a}`;
}

/** Fecha ISO a dd/mm/aaaa, o «—». */
export const fechaCorta = (iso: string | null | undefined) => (iso ? fechaLegible(iso) : '—');
