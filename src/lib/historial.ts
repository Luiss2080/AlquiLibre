import { coincide } from './catalogo';

export type Orden = 'recientes' | 'antiguos' | 'mayor' | 'menor';
export type RangoHistorial = 'todo' | 'mes' | 'tres' | 'anio';

export interface PagoFiltrable {
  id: number;
  fecha: string;
  periodo: string;
  monto: number;
  metodo: string;
  inquilino: string;
  propiedad: string | null;
  recibo_nro: number | null;
}

const iso = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;

/** Fecha mínima (inclusive) del rango, o null para «todo». */
export function desdeRango(rango: RangoHistorial, hoy: Date = new Date()): string | null {
  if (rango === 'mes') return iso(new Date(hoy.getFullYear(), hoy.getMonth(), 1));
  if (rango === 'tres') return iso(new Date(hoy.getFullYear(), hoy.getMonth() - 2, 1));
  if (rango === 'anio') return `${hoy.getFullYear()}-01-01`;
  return null;
}

/** Filtra por método, rango y texto, y ordena. */
export function filtrarHistorial<T extends PagoFiltrable>(
  pagos: T[],
  f: { metodo: string; rango: RangoHistorial; busqueda: string; orden: Orden },
  hoy: Date = new Date(),
): T[] {
  const desde = desdeRango(f.rango, hoy);
  const lista = pagos.filter(
    (p) =>
      (f.metodo === 'todos' || p.metodo === f.metodo) &&
      (desde === null || p.fecha >= desde) &&
      coincide(f.busqueda, p.inquilino, p.propiedad, p.recibo_nro, p.periodo),
  );
  const cmp: Record<Orden, (a: T, b: T) => number> = {
    recientes: (a, b) => (a.fecha === b.fecha ? b.id - a.id : a.fecha < b.fecha ? 1 : -1),
    antiguos: (a, b) => (a.fecha === b.fecha ? a.id - b.id : a.fecha < b.fecha ? -1 : 1),
    mayor: (a, b) => b.monto - a.monto,
    menor: (a, b) => a.monto - b.monto,
  };
  return [...lista].sort(cmp[f.orden]);
}

/** Agrupa por día manteniendo el orden recibido. */
export function agruparPorDia<T extends { fecha: string }>(pagos: T[]): { fecha: string; pagos: T[] }[] {
  const grupos: { fecha: string; pagos: T[] }[] = [];
  for (const p of pagos) {
    const ultimo = grupos[grupos.length - 1];
    if (ultimo && ultimo.fecha === p.fecha) ultimo.pagos.push(p);
    else grupos.push({ fecha: p.fecha, pagos: [p] });
  }
  return grupos;
}
