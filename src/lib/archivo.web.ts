import * as DocumentPicker from 'expo-document-picker';

import type { ArchivoTexto } from './archivo';

/** En el navegador el selector devuelve un File del DOM: se lee directo, sin sistema de archivos. */
export async function elegirArchivoTexto(): Promise<ArchivoTexto> {
  const r = await DocumentPicker.getDocumentAsync({ type: ['application/json', 'text/plain'], multiple: false });
  if (r.canceled || !r.assets?.length) return null;
  const a = r.assets[0];
  const texto = a.file ? await a.file.text() : await (await fetch(a.uri)).text();
  return { nombre: a.name, texto };
}
