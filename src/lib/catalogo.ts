import type { Ionicons } from '@expo/vector-icons';

/** Catálogo de tipos de propiedad (la imagen de cada uno está en src/ui/imagenes.ts). */
export const TIPOS_PROPIEDAD = [
  { valor: 'departamento', texto: 'Departamento', icono: 'business' },
  { valor: 'casa', texto: 'Casa', icono: 'home' },
  { valor: 'cuarto', texto: 'Cuarto', icono: 'bed' },
  { valor: 'local', texto: 'Local comercial', icono: 'storefront' },
  { valor: 'oficina', texto: 'Oficina', icono: 'briefcase' },
  { valor: 'garaje', texto: 'Garaje', icono: 'car' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export type TipoPropiedad = (typeof TIPOS_PROPIEDAD)[number]['valor'];

export function tipoDe(valor: string | null | undefined) {
  return TIPOS_PROPIEDAD.find((t) => t.valor === valor) ?? TIPOS_PROPIEDAD[0];
}

/** Métodos de pago que se anotan en el recibo. */
export const METODOS_PAGO = [
  { valor: 'efectivo', texto: 'Efectivo', icono: 'cash-outline' },
  { valor: 'transferencia', texto: 'Transferencia', icono: 'swap-horizontal-outline' },
  { valor: 'qr', texto: 'QR', icono: 'qr-code-outline' },
] as const satisfies readonly { valor: string; texto: string; icono: keyof typeof Ionicons.glyphMap }[];

export function metodoDe(valor: string | null | undefined) {
  return METODOS_PAGO.find((m) => m.valor === valor) ?? METODOS_PAGO[0];
}

/** Minúsculas y sin tildes, para buscar «lucia» y encontrar «Lucía». */
export function normalizarTexto(t: string): string {
  return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

/** ¿Alguno de los campos contiene la búsqueda? Búsqueda vacía: siempre sí. */
export function coincide(busqueda: string, ...campos: (string | number | null | undefined)[]): boolean {
  const b = normalizarTexto(busqueda);
  if (!b) return true;
  return campos.some((c) => c !== null && c !== undefined && normalizarTexto(String(c)).includes(b));
}
