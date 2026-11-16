import AsyncStorage from '@react-native-async-storage/async-storage';
import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useSesion } from '@/auth/sesion';
import type { ColorCirculo } from '@/components/CirculoIcono';
import { aMascota, type FilaMascota, type Mascota } from '@/data/mascotas';
import { subirArchivo } from '@/lib/almacenamiento';
import { supabase } from '@/lib/supabase';

const BUCKET_FOTOS = 'fotos-mascotas';
const COLORES: ColorCirculo[] = ['acento', 'amarillo', 'rosa', 'azul', 'verde'];

const tipoDeImagen = (ext: string) => (ext === 'png' ? 'image/png' : ext === 'webp' ? 'image/webp' : 'image/jpeg');

export type NuevaMascota = {
  nombre: string;
  raza: string;
  sexo: 'Hembra' | 'Macho';
  /** "2016-09-07" o vacío. */
  nacimiento: string | null;
  pesoKg: number | null;
  alturaCm: number | null;
  /** Archivo local elegido en el selector de fotos. */
  fotoUri?: string;
};

type Contexto = {
  mascotas: Mascota[];
  /** Mascota que muestran Inicio, Cuidados, Vacunas e Historial; null si aún no hay ninguna. */
  activa: Mascota | null;
  /** Cambia la mascota activa (se recuerda entre sesiones). */
  elegir: (id: string) => void;
  cargando: boolean;
  error: string | null;
  recargar: () => Promise<void>;
  agregar: (m: NuevaMascota) => Promise<{ error?: string }>;
  actualizar: (id: string, m: NuevaMascota) => Promise<{ error?: string }>;
  /** Borra la mascota y, en cascada, sus vacunas, cuidados y consultas. */
  eliminar: (id: string) => Promise<{ error?: string }>;
};

const ContextoMascotas = createContext<Contexto | null>(null);

async function leerMascotas(): Promise<{ mascotas: Mascota[] } | { error: string }> {
  const { data, error } = await supabase
    .from('mascotas')
    .select('*')
    .order('creada_en', { ascending: true })
    .overrideTypes<FilaMascota[], { merge: false }>();
  if (error || !data) return { error: 'No pudimos cargar tus mascotas.' };
  // Las fotos viven en un bucket privado: se piden URLs firmadas de una hora.
  const rutas = data.map((f) => f.foto_path).filter((r): r is string => !!r);
  const urls = new Map<string, string>();
  if (rutas.length) {
    const { data: firmadas } = await supabase.storage.from(BUCKET_FOTOS).createSignedUrls(rutas, 3600);
    firmadas?.forEach((f) => f.path && f.signedUrl && urls.set(f.path, f.signedUrl));
  }
  return { mascotas: data.map((f) => aMascota(f, f.foto_path ? urls.get(f.foto_path) : undefined)) };
}

export function ProveedorMascotas({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const usuarioId = sesion?.user.id;
  const [mascotas, setMascotas] = useState<Mascota[]>([]);
  // Usuario al que pertenecen los datos en memoria; mientras no coincide con la sesión, se está cargando.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activaId, setActivaId] = useState<string | null>(null);
  const claveActiva = `gala.mascota-activa.${usuarioId}`;

  // Recupera la última mascota elegida en este dispositivo.
  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    AsyncStorage.getItem(claveActiva)
      .then((id) => vigente && id && setActivaId(id))
      .catch(() => {});
    return () => {
      vigente = false;
    };
  }, [usuarioId, claveActiva]);

  const elegir = useCallback(
    (id: string) => {
      setActivaId(id);
      AsyncStorage.setItem(claveActiva, id).catch(() => {});
    },
    [claveActiva],
  );

  const aplicar = useCallback((r: Awaited<ReturnType<typeof leerMascotas>>) => {
    if ('error' in r) setError(r.error);
    else {
      setMascotas(r.mascotas);
      setError(null);
    }
    setCargadoDe(usuarioId ?? null);
  }, [usuarioId]);

  const recargar = useCallback(async () => {
    if (usuarioId) aplicar(await leerMascotas());
  }, [usuarioId, aplicar]);

  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    leerMascotas().then((r) => vigente && aplicar(r));
    return () => {
      vigente = false;
    };
  }, [usuarioId, aplicar]);

  const actualizar = useCallback(
    async (id: string, m: NuevaMascota) => {
      if (!usuarioId) return { error: 'Inicia sesión para continuar.' };
      const anterior = mascotas.find((x) => x.id === id);
      let fotoPath = anterior?.fotoPath ?? null;
      let fotoNueva: string | null = null;
      if (m.fotoUri) {
        const ext = (m.fotoUri.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
        fotoNueva = `${usuarioId}/${Date.now()}.${ext}`;
        const subida = await subirArchivo(BUCKET_FOTOS, fotoNueva, m.fotoUri, tipoDeImagen(ext));
        if (!subida) return { error: 'No pudimos subir la foto. Inténtalo de nuevo.' };
        fotoPath = fotoNueva;
      }
      const { error: e } = await supabase
        .from('mascotas')
        .update({
          nombre: m.nombre,
          raza: m.raza || null,
          sexo: m.sexo,
          nacimiento: m.nacimiento,
          peso_kg: m.pesoKg,
          altura_cm: m.alturaCm,
          foto_path: fotoPath,
        })
        .eq('id', id);
      if (e) {
        if (fotoNueva) await supabase.storage.from(BUCKET_FOTOS).remove([fotoNueva]);
        return { error: 'No pudimos guardar los cambios. Inténtalo de nuevo.' };
      }
      // La foto anterior ya no se usa.
      if (fotoNueva && anterior?.fotoPath) await supabase.storage.from(BUCKET_FOTOS).remove([anterior.fotoPath]);
      await recargar();
      return {};
    },
    [usuarioId, mascotas, recargar],
  );

  const eliminar = useCallback(
    async (id: string) => {
      const anterior = mascotas.find((x) => x.id === id);
      // Los archivos de las consultas viven en Storage: la cascada de la base no los borra.
      const { data: adjuntos } = await supabase
        .from('archivos_consulta')
        .select('path, consultas!inner(mascota_id)')
        .eq('consultas.mascota_id', id);
      const { error: e } = await supabase.from('mascotas').delete().eq('id', id);
      if (e) return { error: 'No pudimos eliminar la mascota. Inténtalo de nuevo.' };
      const rutas = (adjuntos ?? []).map((a: { path: string }) => a.path);
      if (rutas.length) await supabase.storage.from('documentos').remove(rutas);
      if (anterior?.fotoPath) await supabase.storage.from(BUCKET_FOTOS).remove([anterior.fotoPath]);
      await recargar();
      return {};
    },
    [mascotas, recargar],
  );

  const agregar = useCallback(
    async (m: NuevaMascota) => {
      if (!usuarioId) return { error: 'Inicia sesión para continuar.' };

      let fotoPath: string | null = null;
      if (m.fotoUri) {
        const ext = (m.fotoUri.split('?')[0].split('.').pop() || 'jpg').toLowerCase();
        fotoPath = `${usuarioId}/${Date.now()}.${ext}`;
        const subida = await subirArchivo(BUCKET_FOTOS, fotoPath, m.fotoUri, tipoDeImagen(ext));
        if (!subida) return { error: 'No pudimos subir la foto. Inténtalo de nuevo.' };
      }

      const { data: creada, error: e } = await supabase
        .from('mascotas')
        .insert({
        nombre: m.nombre,
        raza: m.raza || null,
        sexo: m.sexo,
        nacimiento: m.nacimiento,
        peso_kg: m.pesoKg,
        altura_cm: m.alturaCm,
        color: COLORES[mascotas.length % COLORES.length],
        foto_path: fotoPath,
      })
        .select('id')
        .single();
      if (e || !creada) {
        if (fotoPath) await supabase.storage.from(BUCKET_FOTOS).remove([fotoPath]);
        return { error: 'No pudimos guardar la mascota. Inténtalo de nuevo.' };
      }
      await recargar();
      // La mascota recién agregada pasa a ser la activa.
      elegir(creada.id);
      return {};
    },
    [usuarioId, mascotas.length, recargar, elegir],
  );

  // Al cerrar sesión no deben quedar a la vista las mascotas de la cuenta anterior.
  const valor = useMemo<Contexto>(() => {
    const listo = !!usuarioId && cargadoDe === usuarioId;
    const lista = listo ? mascotas : [];
    const activa = lista.find((m) => m.id === activaId) ?? lista[0] ?? null;
    return {
      mascotas: lista,
      activa,
      elegir,
      cargando: !!usuarioId && !listo,
      error: listo ? error : null,
      recargar,
      agregar,
      actualizar,
      eliminar,
    };
  }, [usuarioId, mascotas, activaId, elegir, cargadoDe, error, recargar, agregar, actualizar, eliminar]);

  return <ContextoMascotas.Provider value={valor}>{children}</ContextoMascotas.Provider>;
}

export function useMascotas() {
  const ctx = useContext(ContextoMascotas);
  if (!ctx) throw new Error('useMascotas debe usarse dentro de <ProveedorMascotas>');
  return ctx;
}
