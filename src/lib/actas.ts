import type { Ionicons } from '@expo/vector-icons';

import { formatearMonto } from './format';
import { aNumero } from './validacion';

/** Ambientes del acta de entrega y devolución (HU-03 de la propuesta). */
export const AMBIENTES: { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[] = [
  { valor: 'sala', texto: 'Sala', icono: 'tv-outline' },
  { valor: 'cocina', texto: 'Cocina', icono: 'restaurant-outline' },
  { valor: 'dormitorio', texto: 'Dormitorio', icono: 'bed-outline' },
  { valor: 'bano', texto: 'Baño', icono: 'water-outline' },
  { valor: 'otro', texto: 'Otro', icono: 'grid-outline' },
];

export type TipoActa = 'entrega' | 'devolucion';
export const TEXTO_ACTA: Record<TipoActa, string> = { entrega: 'Acta de entrega', devolucion: 'Acta de devolución' };

export interface Acta {
  id: number;
  inquilino_id: number;
  tipo: TipoActa;
  fecha: string;
  nota: string | null;
  firmada: string | null;
}
export interface FotoActa {
  id: number;
  acta_id: number;
  ambiente: string;
  uri: string;
  creado: string;
}

/** RP-03: un acta firmada no se modifica. */
export const actaEditable = (a: Pick<Acta, 'firmada'> | null) => a !== null && a.firmada === null;

/** Para firmar hace falta al menos una foto. */
export function puedeFirmar(a: Pick<Acta, 'firmada'> | null, fotos: number): string | null {
  if (!a) return 'Primero crea el acta';
  if (a.firmada) return 'El acta ya está firmada';
  if (fotos === 0) return 'Agrega al menos una foto antes de firmar';
  return null;
}

/** Fotos de entrega y devolución lado a lado, por ambiente (solo los que tienen alguna foto). */
export function compararActas(entrega: FotoActa[], devolucion: FotoActa[]) {
  return AMBIENTES.map((a) => ({
    ambiente: a,
    entrega: entrega.filter((f) => f.ambiente === a.valor),
    devolucion: devolucion.filter((f) => f.ambiente === a.valor),
  })).filter((g) => g.entrega.length + g.devolucion.length > 0);
}

export type DestinoGarantia = 'completa' | 'parte' | 'retenida';

/** RP-02: al cerrar el contrato se registra qué pasó con la garantía. */
export function validarCierreGarantia(
  garantia: number,
  destino: DestinoGarantia,
  montoTexto: string,
  nota: string,
): { ok: true; devuelta: number; nota: string | null } | { ok: false; errores: { monto?: string; nota?: string } } {
  const motivo = nota.trim();
  if (garantia <= 0) return { ok: true, devuelta: 0, nota: motivo || null };
  if (destino === 'completa') return { ok: true, devuelta: garantia, nota: motivo || null };
  const errores: { monto?: string; nota?: string } = {};
  let devuelta = 0;
  if (destino === 'parte') {
    const n = aNumero(montoTexto);
    if (Number.isNaN(n)) errores.monto = 'Ingresa un número válido';
    else if (n <= 0 || n >= garantia) errores.monto = `Debe ser mayor a 0 y menor a ${formatearMonto(garantia)}`;
    else devuelta = Math.round(n * 100) / 100;
  }
  if (!motivo) errores.nota = 'Anota por qué se retuvo la garantía';
  else if (motivo.length > 200) errores.nota = 'Máximo 200 caracteres';
  return Object.keys(errores).length ? { ok: false, errores } : { ok: true, devuelta, nota: motivo };
}

/** Texto para el detalle de un inquilino dado de baja. */
export function textoGarantia(garantia: number, devuelta: number | null | undefined): string {
  if (devuelta === null || devuelta === undefined) return 'Sin registrar';
  if (garantia <= 0) return 'Sin garantía';
  if (devuelta >= garantia) return 'Devuelta completa';
  if (devuelta <= 0) return 'Retenida completa';
  return `Devuelta en parte (${formatearMonto(devuelta)} de ${formatearMonto(garantia)})`;
}
