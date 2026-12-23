/** Utilidades del selector de fechas (funciones puras, sin zona horaria: todo en fecha local). */

export const NOMBRES_MES = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
/** Semana que empieza el lunes. */
export const DIAS_SEMANA = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

export interface Dia {
  iso: string;
  dia: number;
  /** Pertenece al mes que se está mostrando. */
  delMes: boolean;
}

const dosDigitos = (n: number) => String(n).padStart(2, '0');
export const aISO = (a: number, m: number, d: number) => `${a}-${dosDigitos(m + 1)}-${dosDigitos(d)}`;

/** Lee AAAA-MM-DD; devuelve null si no es una fecha real (por ejemplo 2026-02-30). */
export function leerISO(iso: string | null | undefined): { anio: number; mes: number; dia: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso ?? '');
  if (!m) return null;
  const anio = Number(m[1]);
  const mes = Number(m[2]) - 1;
  const dia = Number(m[3]);
  const f = new Date(anio, mes, dia);
  if (f.getFullYear() !== anio || f.getMonth() !== mes || f.getDate() !== dia) return null;
  return { anio, mes, dia };
}

/** Cuadrícula de 6 semanas (42 días) del mes, con días del mes anterior y siguiente para completar. */
export function cuadriculaMes(anio: number, mes: number): Dia[] {
  const primero = new Date(anio, mes, 1);
  const desfase = (primero.getDay() + 6) % 7; // lunes = 0
  const dias: Dia[] = [];
  for (let i = 0; i < 42; i++) {
    const f = new Date(anio, mes, 1 - desfase + i);
    dias.push({ iso: aISO(f.getFullYear(), f.getMonth(), f.getDate()), dia: f.getDate(), delMes: f.getMonth() === mes });
  }
  return dias;
}

/** «12 de marzo de 2026». */
export function fechaLarga(iso: string | null | undefined): string {
  const f = leerISO(iso);
  if (!f) return '';
  return `${f.dia} de ${NOMBRES_MES[f.mes]} de ${f.anio}`;
}

/** Mueve un mes (anio, mes) n meses hacia adelante o atrás. */
export function moverMes(anio: number, mes: number, n: number): { anio: number; mes: number } {
  const f = new Date(anio, mes + n, 1);
  return { anio: f.getFullYear(), mes: f.getMonth() };
}
