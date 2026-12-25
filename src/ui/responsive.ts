import { useWindowDimensions } from 'react-native';

/** Ancho desde el que la app se considera en tablet. */
export const ANCHO_TABLET = 768;
/** Ancho máximo del contenido en tablet (centrado). */
export const ANCHO_CONTENIDO = 920;
/** Ancho máximo de hojas inferiores y diálogos en tablet. */
export const ANCHO_HOJA = 560;

export interface Diseno {
  ancho: number;
  alto: number;
  tablet: boolean;
  /** Columnas para grillas de tarjetas: 1 en celular, 2 en tablet, 3 en tablet ancha. */
  columnas: number;
  /** Ancho útil del contenido (ya limitado al máximo). */
  anchoContenido: number;
}

/** Calcula el diseño a partir del ancho de la ventana (función pura, se prueba sola). */
export function calcularDiseno(ancho: number, alto: number): Diseno {
  const tablet = ancho >= ANCHO_TABLET;
  const anchoContenido = Math.min(ancho, ANCHO_CONTENIDO);
  const columnas = !tablet ? 1 : anchoContenido >= 900 ? 3 : 2;
  return { ancho, alto, tablet, columnas, anchoContenido };
}

/** Diseño responsive que se actualiza al girar el equipo o cambiar el tamaño de la ventana. */
export function useDiseno(): Diseno {
  const { width, height } = useWindowDimensions();
  return calcularDiseno(width, height);
}
