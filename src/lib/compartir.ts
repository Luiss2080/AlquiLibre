import { File, Paths } from 'expo-file-system';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

/** Texto del botón para compartir el PDF del recibo. */
export const TEXTO_COMPARTIR_PDF = 'Compartir PDF';

/**
 * Genera el PDF del recibo y abre la hoja de compartir del teléfono.
 * Devuelve false si el teléfono no permite compartir archivos.
 * (En el navegador de pruebas lo reemplaza compartir.web.ts.)
 */
export async function compartirPdf(html: string, titulo: string): Promise<boolean> {
  const { uri } = await Print.printToFileAsync({ html });
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: titulo, UTI: 'com.adobe.pdf' });
  return true;
}

/** Guarda un CSV en la caché y abre la hoja de compartir. Devuelve false si no se puede compartir. */
export async function compartirCsv(nombre: string, contenido: string, titulo: string): Promise<boolean> {
  const archivo = new File(Paths.cache, nombre);
  if (archivo.exists) archivo.delete();
  archivo.create();
  archivo.write(contenido);
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(archivo.uri, { mimeType: 'text/csv', dialogTitle: titulo });
  return true;
}

/** Guarda un archivo de texto (por ejemplo, el respaldo JSON) y abre la hoja de compartir. */
export async function compartirArchivo(nombre: string, contenido: string, mimeType: string, titulo: string): Promise<boolean> {
  const archivo = new File(Paths.cache, nombre);
  if (archivo.exists) archivo.delete();
  archivo.create();
  archivo.write(contenido);
  if (!(await Sharing.isAvailableAsync())) return false;
  await Sharing.shareAsync(archivo.uri, { mimeType, dialogTitle: titulo });
  return true;
}
