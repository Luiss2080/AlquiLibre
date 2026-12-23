import type { NuevoInquilino, NuevoPropiedad } from '../db/tipos';

export type Errores<T> = Partial<Record<keyof T, string>>;
export type Resultado<T> = { ok: true; datos: T } | { ok: false; errores: Errores<T> };

export const MSG = {
  obligatorio: 'Completa este campo',
  numero: 'Ingresa un número válido',
  monto: 'El monto debe ser mayor a 0',
  fecha: 'Fecha no válida',
  telefono: 'Teléfono no válido',
  dia: 'Ingresa un día entre 1 y 31',
  largo: 'Máximo 80 caracteres',
};

/** Convierte "1.250,50" o "1250.5" en número; NaN si no es válido. */
export function aNumero(texto: string): number {
  const t = texto.trim().replace(/\s/g, '');
  if (t === '') return NaN;
  // Formato boliviano: punto de miles y coma decimal; "1.500" es mil quinientos.
  const miles = /^\d{1,3}(\.\d{3})+$/.test(t);
  const normal = t.includes(',') ? t.replace(/\./g, '').replace(',', '.') : miles ? t.replace(/\./g, '') : t;
  return /^-?\d+(\.\d+)?$/.test(normal) ? Number(normal) : NaN;
}

const dosDecimales = (n: number) => Math.round(n * 100) / 100;

/** Fecha real AAAA-MM-DD. */
export function fechaValida(texto: string): boolean {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(texto);
  if (!m) return false;
  const [a, mes, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const f = new Date(a, mes - 1, d);
  return f.getFullYear() === a && f.getMonth() === mes - 1 && f.getDate() === d;
}

export interface FormPropiedad {
  nombre: string;
  direccion: string;
  monto_mensual: string;
  /** Tipo del catálogo; si falta, departamento. */
  tipo?: string;
}

export function validarPropiedad(f: FormPropiedad): Resultado<NuevoPropiedad> {
  const errores: Errores<NuevoPropiedad> = {};
  const nombre = f.nombre.trim();
  const direccion = f.direccion.trim();
  const monto = aNumero(f.monto_mensual);
  if (!nombre) errores.nombre = MSG.obligatorio;
  else if (nombre.length > 80) errores.nombre = MSG.largo;
  if (direccion.length > 80) errores.direccion = MSG.largo;
  if (Number.isNaN(monto)) errores.monto_mensual = MSG.numero;
  else if (monto <= 0) errores.monto_mensual = MSG.monto;
  if (Object.keys(errores).length) return { ok: false, errores };
  return {
    ok: true,
    datos: { nombre, direccion: direccion || null, monto_mensual: dosDecimales(monto), tipo: f.tipo || 'departamento' },
  };
}

export interface FormInquilino {
  nombre: string;
  telefono: string;
  dia_cobro: string;
  fecha_ingreso: string;
  garantia: string;
  fin_contrato: string;
}

export function validarInquilino(f: FormInquilino, propiedadId: number | null): Resultado<NuevoInquilino> {
  const errores: Errores<NuevoInquilino> = {};
  const nombre = f.nombre.trim();
  const tel = f.telefono.trim();
  const telLimpio = tel.replace(/[\s-]/g, '');
  const dia = aNumero(f.dia_cobro);
  const garantia = f.garantia.trim() === '' ? 0 : aNumero(f.garantia);
  const ingreso = f.fecha_ingreso.trim();
  const fin = f.fin_contrato.trim();

  if (!nombre) errores.nombre = MSG.obligatorio;
  else if (nombre.length > 80) errores.nombre = MSG.largo;
  if (tel && !/^\d{7,15}$/.test(telLimpio)) errores.telefono = MSG.telefono;
  if (!Number.isInteger(dia) || dia < 1 || dia > 31) errores.dia_cobro = MSG.dia;
  if (Number.isNaN(garantia) || garantia < 0) errores.garantia = MSG.numero;
  if (ingreso && !fechaValida(ingreso)) errores.fecha_ingreso = MSG.fecha;
  if (fin && !fechaValida(fin)) errores.fin_contrato = MSG.fecha;
  else if (fin && ingreso && !errores.fecha_ingreso && fin < ingreso) {
    errores.fin_contrato = 'El fin debe ser posterior al ingreso';
  }
  if (Object.keys(errores).length) return { ok: false, errores };
  return {
    ok: true,
    datos: {
      propiedad_id: propiedadId,
      nombre,
      telefono: telLimpio || null,
      dia_cobro: dia,
      fecha_ingreso: ingreso || null,
      garantia: dosDecimales(garantia),
      fin_contrato: fin || null,
    },
  };
}

/** RN-01: una propiedad solo admite un inquilino vigente (sin fecha_baja). */
export function puedeAsignarInquilino(inquilinos: { fecha_baja: string | null }[]): boolean {
  return !inquilinos.some((i) => i.fecha_baja === null);
}

/** Normaliza un nombre para compararlo: sin tildes, sin mayúsculas y sin espacios de más. */
export function normalizarNombre(nombre: string): string {
  return nombre
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

/** Hay otra propiedad (distinta de `idPropio`) con el mismo nombre. */
export function nombreRepetido(nombre: string, existentes: { id: number; nombre: string }[], idPropio: number | null = null): boolean {
  const n = normalizarNombre(nombre);
  return n !== '' && existentes.some((e) => e.id !== idPropio && normalizarNombre(e.nombre) === n);
}
