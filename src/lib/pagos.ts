import { aNumero, fechaValida, MSG } from './validacion';

/** Período AAAA-MM de una fecha (RN-02). */
export function periodoDe(fecha: Date = new Date()): string {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, '0')}`;
}

export function periodoValido(p: string): boolean {
  return /^\d{4}-(0[1-9]|1[0-2])$/.test(p);
}

/** Día de cobro efectivo: si el mes es más corto, el último día (día 31 en febrero → 28 o 29). */
export function diaDeCobro(anio: number, mes: number, dia: number): number {
  const ultimo = new Date(anio, mes, 0).getDate(); // mes 1-12
  return Math.min(dia, ultimo);
}

const redondear = (n: number) => Math.round(n * 100) / 100;

export function saldoPeriodo(montoMensual: number, pagos: { monto: number }[]): number {
  const pagado = pagos.reduce((t, p) => t + p.monto, 0);
  return Math.max(0, redondear(montoMensual - pagado));
}

export interface DatosMorosidad {
  montoMensual: number;
  diaCobro: number;
  fechaIngreso: string | null;
  finContrato: string | null;
  fechaBaja: string | null;
  /** Pagos del período evaluado. */
  pagosPeriodo: { monto: number }[];
}

export interface EstadoCobro {
  saldo: number;
  moroso: boolean;
  diasAtraso: number;
  contratoVencido: boolean;
}

/** Días hasta el fin de contrato (negativo si ya venció); null si es indefinido. */
export function diasParaVencer(finContrato: string | null, hoy: Date = new Date()): number | null {
  if (finContrato === null) return null;
  const [a, m, d] = finContrato.split('-').map(Number);
  const fin = new Date(a, m - 1, d).getTime();
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate()).getTime();
  return Math.round((fin - base) / 86400000);
}

const aISO = (f: Date) => `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
const inicioDia = (f: Date) => new Date(f.getFullYear(), f.getMonth(), f.getDate());

/** RN-03 y RN-04: saldo del período actual y si el inquilino está moroso. */
export function estadoCobro(d: DatosMorosidad, hoy: Date = new Date()): EstadoCobro {
  const saldo = saldoPeriodo(d.montoMensual, d.pagosPeriodo);
  const contratoVencido = d.finContrato !== null && d.finContrato < aISO(hoy);
  if (d.fechaBaja !== null) return { saldo, moroso: false, diasAtraso: 0, contratoVencido };

  const diaEfectivo = diaDeCobro(hoy.getFullYear(), hoy.getMonth() + 1, d.diaCobro);
  const fechaCobro = new Date(hoy.getFullYear(), hoy.getMonth(), diaEfectivo);
  const ingresoDespues = d.fechaIngreso !== null && d.fechaIngreso > aISO(fechaCobro);
  const pasoElDia = inicioDia(hoy).getTime() > fechaCobro.getTime();
  const moroso = pasoElDia && saldo > 0 && !ingresoDespues;
  const diasAtraso = moroso ? Math.round((inicioDia(hoy).getTime() - fechaCobro.getTime()) / 86400000) : 0;
  return { saldo, moroso, diasAtraso, contratoVencido };
}

export interface FormPago {
  periodo: string;
  monto: string;
  fecha: string;
  saldo: number;
}

export type ErroresPago = Partial<Record<'periodo' | 'monto' | 'fecha', string>>;

/** RN-02: no se registra un período ya completo ni se paga más que el saldo. */
export function validarPago(
  f: FormPago,
  hoy: Date = new Date(),
): { ok: true; monto: number } | { ok: false; errores: ErroresPago } {
  const errores: ErroresPago = {};
  const monto = aNumero(f.monto);
  if (!periodoValido(f.periodo.trim())) errores.periodo = 'Usa el formato AAAA-MM';
  if (!fechaValida(f.fecha.trim())) errores.fecha = MSG.fecha;
  // Un cobro no puede tener fecha posterior a hoy (se cuenta en el mes equivocado).
  else if (f.fecha.trim() > aISO(hoy)) errores.fecha = 'La fecha del pago no puede ser posterior a hoy';
  if (Number.isNaN(monto)) errores.monto = MSG.numero;
  else if (monto <= 0) errores.monto = MSG.monto;
  else if (f.saldo <= 0) errores.periodo = 'Este período ya está completo';
  else if (redondear(monto) > f.saldo) errores.monto = `El monto supera el saldo (${f.saldo.toFixed(2)})`;
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, monto: redondear(monto) };
}
