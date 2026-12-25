import { periodoDe } from './pagos';

/** Período AAAA-MM siguiente al de `hoy`. */
export function periodoSiguiente(hoy: Date = new Date()): string {
  return periodoDe(new Date(hoy.getFullYear(), hoy.getMonth() + 1, 1));
}

export interface PlanAlquiler {
  monto_mensual: number;
  monto_nuevo: number | null;
  monto_desde: string | null;
}

/**
 * Caso borde del SPEC: si el alquiler cambia a mitad de contrato, el nuevo monto aplica desde
 * el próximo período. Con la propiedad libre no hay contrato en curso y cambia en el acto.
 * Volver a poner el monto actual cancela un cambio programado.
 */
export function planCambioAlquiler(actual: number, nuevo: number, ocupada: boolean, hoy: Date = new Date()): PlanAlquiler {
  if (!ocupada) return { monto_mensual: nuevo, monto_nuevo: null, monto_desde: null };
  if (nuevo === actual) return { monto_mensual: actual, monto_nuevo: null, monto_desde: null };
  return { monto_mensual: actual, monto_nuevo: nuevo, monto_desde: periodoSiguiente(hoy) };
}

/** Monto que corresponde cobrar en un período, con un cambio programado o sin él. */
export function montoDelPeriodo(p: PlanAlquiler, periodo: string): number {
  return p.monto_desde && p.monto_nuevo !== null && periodo >= p.monto_desde ? p.monto_nuevo : p.monto_mensual;
}
