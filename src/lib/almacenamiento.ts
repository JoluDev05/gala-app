import { File } from 'expo-file-system';
import { Platform } from 'react-native';

import { supabase } from './supabase';

/**
 * Lee un archivo local (del selector de fotos o de documentos) como bytes.
 * En móvil se usa expo-file-system: `fetch(uri).arrayBuffer()` devuelve contenido vacío
 * con URIs `file://` y `content://`, y la subida "funciona" pero guarda un archivo roto.
 */
async function leerArchivo(uri: string): Promise<ArrayBuffer> {
  if (Platform.OS === 'web') return (await fetch(uri)).arrayBuffer();
  const bytes = await new File(uri).bytes();
  return bytes.buffer;
}

/** Sube un archivo local a un bucket. Devuelve si se subió; nunca lanza. */
export async function subirArchivo(bucket: string, ruta: string, uri: string, tipo: string) {
  try {
    const cuerpo = await leerArchivo(uri);
    // Un archivo vacío indica que la lectura falló: mejor avisar que guardar algo inservible.
    if (cuerpo.byteLength === 0) return false;
    const { error } = await supabase.storage.from(bucket).upload(ruta, cuerpo, { contentType: tipo });
    return !error;
  } catch {
    return false;
  }
}
