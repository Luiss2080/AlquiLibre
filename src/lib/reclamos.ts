import type { Ionicons } from '@expo/vector-icons';

import type { TonoChip } from '../components/ui/Chip';

type Icono = keyof typeof Ionicons.glyphMap;

/** Categorías de reclamos de los inquilinos. */
export const CATEGORIAS_RECLAMO: { valor: string; texto: string; icono: Icono }[] = [
  { valor: 'mantenimiento', texto: 'Mantenimiento', icono: 'construct-outline' },
  { valor: 'plomeria', texto: 'Plomería', icono: 'water-outline' },
  { valor: 'electricidad', texto: 'Electricidad', icono: 'flash-outline' },
  { valor: 'limpieza', texto: 'Limpieza', icono: 'sparkles-outline' },
  { valor: 'convivencia', texto: 'Convivencia', icono: 'people-outline' },
  { valor: 'otro', texto: 'Otro', icono: 'ellipsis-horizontal-circle-outline' },
];

export const categoriaDe = (v: string) => CATEGORIAS_RECLAMO.find((c) => c.valor === v) ?? CATEGORIAS_RECLAMO[CATEGORIAS_RECLAMO.length - 1];

export const ESTADOS_RECLAMO = {
  abierto: { texto: 'Abierto', tono: 'aviso' as TonoChip, icono: 'radio-button-on-outline' as Icono },
  en_curso: { texto: 'En curso', tono: 'info' as TonoChip, icono: 'hourglass-outline' as Icono },
  resuelto: { texto: 'Resuelto', tono: 'exito' as TonoChip, icono: 'checkmark-circle-outline' as Icono },
};

export const PRIORIDADES = {
  baja: { texto: 'Baja', tono: 'neutro' as TonoChip },
  media: { texto: 'Media', tono: 'aviso' as TonoChip },
  alta: { texto: 'Alta', tono: 'peligro' as TonoChip },
};

/** Valida el formulario de reclamo; devuelve los errores por campo. */
export function validarReclamo(f: { asunto: string; detalle: string }): Partial<Record<'asunto' | 'detalle', string>> {
  const e: Partial<Record<'asunto' | 'detalle', string>> = {};
  if (f.asunto.trim().length < 3) e.asunto = 'Escribe de qué se trata (al menos 3 letras)';
  else if (f.asunto.trim().length > 80) e.asunto = 'Máximo 80 caracteres';
  if (f.detalle.trim().length > 600) e.detalle = 'Máximo 600 caracteres';
  return e;
}

/** El siguiente estado en el seguimiento (resuelto se puede reabrir). */
export function siguienteEstado(e: 'abierto' | 'en_curso' | 'resuelto'): 'abierto' | 'en_curso' | 'resuelto' {
  return e === 'abierto' ? 'en_curso' : e === 'en_curso' ? 'resuelto' : 'abierto';
}
