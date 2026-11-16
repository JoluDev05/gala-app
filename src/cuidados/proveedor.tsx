import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useSesion } from '@/auth/sesion';
import { aCuidado, tituloAutomatico, type Cuidado, type FilaCuidado, type TipoCuidado } from '@/data/cuidados';
import { supabase } from '@/lib/supabase';

/** Se cargan los últimos días: la pantalla muestra la actividad reciente. */
const DIAS_VISIBLES = 14;

export type NuevoCuidado = {
  mascotaId: string;
  tipo: TipoCuidado;
  /** Momento en que ocurrió. */
  cuando: Date;
  duracionMin: number | null;
  distanciaKm: number | null;
  cantidadG: number | null;
  notas: string;
};

type Contexto = {
  cuidados: Cuidado[];
  cargando: boolean;
  error: string | null;
  /** Vuelve a leer todo desde la base (por ejemplo, tras borrar una mascota). */
  recargar: () => Promise<void>;
  cuidadosDe: (mascotaId: string | undefined) => Cuidado[];
  agregar: (c: NuevoCuidado) => Promise<{ error?: string }>;
  actualizar: (id: string, c: NuevoCuidado) => Promise<{ error?: string }>;
  eliminar: (id: string) => Promise<{ error?: string }>;
};

const ContextoCuidados = createContext<Contexto | null>(null);

/** Columnas que dependen de lo que el usuario escribe (sirve para crear y para editar). */
function columnas(c: NuevoCuidado) {
  return {
    tipo: c.tipo,
    titulo: tituloAutomatico(c.tipo, c.cuando.getHours(), c.notas),
    ocurrido_en: c.cuando.toISOString(),
    // En "Tiempo juntos" las notas ya son el título.
    detalle: c.tipo === 'juntos' ? null : c.notas || null,
    distancia_km: c.distanciaKm,
    duracion_min: c.duracionMin,
    cantidad_g: c.cantidadG,
  };
}

async function leerCuidados(): Promise<{ cuidados: Cuidado[] } | { error: string }> {
  const desde = new Date();
  desde.setDate(desde.getDate() - DIAS_VISIBLES);
  desde.setHours(0, 0, 0, 0);
  const { data, error } = await supabase
    .from('cuidados')
    .select('id, mascota_id, tipo, titulo, ocurrido_en, detalle, distancia_km, duracion_min, cantidad_g')
    .gte('ocurrido_en', desde.toISOString())
    .order('ocurrido_en', { ascending: false })
    .limit(500)
    .overrideTypes<FilaCuidado[], { merge: false }>();
  if (error || !data) return { error: 'No pudimos cargar los cuidados.' };
  return { cuidados: data.map(aCuidado) };
}

export function ProveedorCuidados({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const usuarioId = sesion?.user.id;
  const [cuidados, setCuidados] = useState<Cuidado[]>([]);
  // Usuario al que pertenecen los datos en memoria; mientras no coincide con la sesión, se está cargando.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const aplicar = useCallback((r: Awaited<ReturnType<typeof leerCuidados>>) => {
    if ('error' in r) setError(r.error);
    else {
      setCuidados(r.cuidados);
      setError(null);
    }
    setCargadoDe(usuarioId ?? null);
  }, [usuarioId]);

  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    leerCuidados().then((r) => vigente && aplicar(r));
    return () => {
      vigente = false;
    };
  }, [usuarioId, aplicar]);

  const recargar = useCallback(async () => {
    if (usuarioId) aplicar(await leerCuidados());
  }, [usuarioId, aplicar]);

  const agregar = useCallback(
    async (c: NuevoCuidado) => {
      const { error: e } = await supabase.from('cuidados').insert({ mascota_id: c.mascotaId, ...columnas(c) });
      if (e) return { error: 'No pudimos guardar el registro. Inténtalo de nuevo.' };
      aplicar(await leerCuidados());
      return {};
    },
    [aplicar],
  );

  const actualizar = useCallback(
    async (id: string, c: NuevoCuidado) => {
      const { error: e } = await supabase.from('cuidados').update(columnas(c)).eq('id', id);
      if (e) return { error: 'No pudimos guardar los cambios. Inténtalo de nuevo.' };
      aplicar(await leerCuidados());
      return {};
    },
    [aplicar],
  );

  const eliminar = useCallback(
    async (id: string) => {
      const { error: e } = await supabase.from('cuidados').delete().eq('id', id);
      if (e) return { error: 'No pudimos eliminar el registro. Inténtalo de nuevo.' };
      aplicar(await leerCuidados());
      return {};
    },
    [aplicar],
  );

  const valor = useMemo<Contexto>(() => {
    const listo = !!usuarioId && cargadoDe === usuarioId;
    const lista = listo ? cuidados : [];
    return {
      cuidados: lista,
      cargando: !!usuarioId && !listo,
      error: listo ? error : null,
      recargar,
      cuidadosDe: (id) => lista.filter((x) => x.mascotaId === id),
      agregar,
      actualizar,
      eliminar,
    };
  }, [usuarioId, cuidados, cargadoDe, error, recargar, agregar, actualizar, eliminar]);

  return <ContextoCuidados.Provider value={valor}>{children}</ContextoCuidados.Provider>;
}

export function useCuidados() {
  const ctx = useContext(ContextoCuidados);
  if (!ctx) throw new Error('useCuidados debe usarse dentro de <ProveedorCuidados>');
  return ctx;
}
