import { estadoCobro, periodoDe } from './pagos';

export interface InquilinoMes {
  id: number;
  montoMensual: number;
  diaCobro: number;
  fechaIngreso: string | null;
  fechaBaja: string | null;
}

export interface FilaMes {
  periodo: string;
  cobrado: number;
  esperado: number;
  pendiente: number;
  morosos: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

/** ¿El inquilino estaba vigente durante el período AAAA-MM? */
export function vigenteEn(i: InquilinoMes, periodo: string): boolean {
  const ingreso = i.fechaIngreso ? i.fechaIngreso.slice(0, 7) : '0000-00';
  const baja = i.fechaBaja ? i.fechaBaja.slice(0, 7) : '9999-99';
  return ingreso <= periodo && periodo <= baja;
}

/** HU-06: cobrado, esperado, pendiente y morosos de un mes. Un período pasado con saldo cuenta como moroso; el actual sigue RN-04, igual que Inicio. */
export function resumenMes(periodo: string, inquilinos: InquilinoMes[], pagos: { inquilino_id: number; periodo: string; monto: number }[], hoy: Date = new Date()): FilaMes {
  const delMes = pagos.filter((p) => p.periodo === periodo);
  const cobrado = r2(delMes.reduce((t, p) => t + p.monto, 0));
  let esperado = 0;
  let pendiente = 0;
  let morosos = 0;
  const periodoActual = periodoDe(hoy);
  for (const i of inquilinos.filter((x) => vigenteEn(x, periodo))) {
    const pagado = delMes.filter((p) => p.inquilino_id === i.id).reduce((t, p) => t + p.monto, 0);
    const saldo = Math.max(0, r2(i.montoMensual - pagado));
    esperado += i.montoMensual;
    pendiente += saldo;
    const moroso = periodo === periodoActual
      ? estadoCobro({ ...i, finContrato: null, pagosPeriodo: [{ monto: pagado }] }, hoy).moroso
      : saldo > 0 && periodo < periodoActual;
    if (moroso) morosos++;
  }
  return { periodo, cobrado, esperado: r2(esperado), pendiente: r2(pendiente), morosos };
}

/** Los últimos `n` períodos hasta el actual, del más reciente al más antiguo. */
export function ultimosPeriodos(n: number, hoy: Date = new Date()): string[] {
  return Array.from({ length: n }, (_, k) => periodoDe(new Date(hoy.getFullYear(), hoy.getMonth() - k, 1)));
}
