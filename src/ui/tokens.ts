/**
 * Tokens de diseño de AlquiLibre con las medidas de CrucePass: radios 24 / 18 / 999,
 * sombra suave 0 4 16 al 7 % y degradados de marca para íconos y botones.
 */
export const colores = {
  profundo: '#1E3A8A',
  secundario: '#2563EB',
  primario: '#0EA5E9',
  acento: '#10B981',
  acentoOscuro: '#047857',
  aviso: '#F59E0B',
  avisoOscuro: '#92400E',
  peligro: '#DC2626',
  fondo: '#F1F5F9',
  tinta: '#0F172A',
  gris: '#64748B',
  linea: '#E2E8F0',
  blanco: '#FFFFFF',
  celesteClaro: '#E0F2FE',
  azulClaro: '#DBEAFE',
} as const;

export const radios = {
  tarjeta: 24,
  boton: 18,
  campo: 16,
  icono: 14,
  pildora: 999,
} as const;

export const espacios = {
  xs: 4,
  s: 8,
  m: 12,
  l: 16,
  xl: 20,
  xxl: 24,
} as const;

/** Sombra de las hojas y tarjetas: 0 4 16 #0F172A al 7 %. */
export const sombra = {
  shadowColor: '#0F172A',
  shadowOpacity: 0.07,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 4 },
  elevation: 3,
} as const;

/** Degradados de marca (de arriba a la izquierda a abajo a la derecha). */
export const degradados = {
  icono: [colores.primario, colores.secundario] as const,
  iconoOscuro: [colores.secundario, colores.profundo] as const,
  boton: [colores.profundo, colores.secundario, colores.primario] as const,
  acento: ['#34D399', '#059669'] as const,
  peligro: ['#F87171', '#DC2626'] as const,
  cabecera: ['rgba(30,58,138,0.97)', 'rgba(37,99,235,0.78)', 'rgba(14,165,233,0.05)'] as const,
};

export const tipografia = {
  titulo: { fontSize: 22, fontWeight: '800' as const },
  seccion: { fontSize: 17, fontWeight: '800' as const },
  cuerpo: { fontSize: 14, fontWeight: '400' as const },
  nota: { fontSize: 12, fontWeight: '400' as const },
};
