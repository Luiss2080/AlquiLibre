import * as Print from 'expo-print';

/**
 * Reemplazo para react-native-web: el navegador no tiene hoja de compartir ni sistema
 * de archivos, así que el PDF se imprime (o se guarda como PDF) y el CSV se descarga.
 */
export const TEXTO_COMPARTIR_PDF = 'Imprimir o guardar PDF';

export async function compartirPdf(html: string): Promise<boolean> {
  await Print.printAsync({ html });
  return true;
}

export async function compartirCsv(nombre: string, contenido: string): Promise<boolean> {
  const blob = new Blob([`\uFEFF${contenido}`], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
  return true;
}

export async function compartirArchivo(nombre: string, contenido: string, mimeType: string): Promise<boolean> {
  const blob = new Blob([contenido], { type: `${mimeType};charset=utf-8` });
  const url = URL.createObjectURL(blob);
  const enlace = document.createElement('a');
  enlace.href = url;
  enlace.download = nombre;
  enlace.click();
  URL.revokeObjectURL(url);
  return true;
}
