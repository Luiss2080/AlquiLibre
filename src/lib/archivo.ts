import * as DocumentPicker from 'expo-document-picker';
import { File } from 'expo-file-system';

/** Resultado de elegir un archivo de texto: su nombre y contenido, o null si se canceló. */
export type ArchivoTexto = { nombre: string; texto: string } | null;

/** Abre el selector de archivos del teléfono y lee el elegido como texto (respaldo .json). */
export async function elegirArchivoTexto(): Promise<ArchivoTexto> {
  const r = await DocumentPicker.getDocumentAsync({
    type: ['application/json', 'text/plain', 'application/octet-stream'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  return { nombre: a.name, texto: await new File(a.uri).text() };
}
