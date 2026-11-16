import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useSesion } from '@/auth/sesion';
import { aVacuna, type FilaVacuna, type Vacuna } from '@/data/vacunas';
import { supabase } from '@/lib/supabase';

export type CambiosVacuna = {
  nombre: string;
  fecha: string;
  detalle: string;
  estado: 'aplicada' | 'proxima';
};

export type NuevaVacuna = {
  mascotaId: string;
  nombre: string;
  /** Fecha de aplicación "2026-03-12". */
  aplicacion: string;
  /** Fecha de la próxima dosis, si hay. */
  proxima: string | null;
  clinica: string;
  lote: string;
};

type Contexto = {
  vacunas: Vacuna[];
  cargando: boolean;
  error: string | null;
  /** Vuelve a leer todo desde la base (por ejemplo, tras borrar una mascota). */
  recargar: () => Promise<void>;
  vacunasDe: (mascotaId: string | undefined) => Vacuna[];
  agregar: (v: NuevaVacuna) => Promise<{ error?: string }>;
  actualizar: (id: string, c: CambiosVacuna) => Promise<{ error?: string }>;
  eliminar: (id: string) => Promise<{ error?: string }>;
};

const ContextoVacunas = createContext<Contexto | null>(null);

async function leerVacunas(): Promise<{ vacunas: Vacuna[] } | { error: string }> {
  const { data, error } = await supabase
    .from('vacunas')
    .select('id, mascota_id, nombre, estado, fecha, detalle')
    .order('fecha', { ascending: false })
    .overrideTypes<FilaVacuna[], { merge: false }>();
  if (error || !data) return { error: 'No pudimos cargar la cartilla.' };
  return { vacunas: data.map((f) => aVacuna(f)) };
}

export function ProveedorVacunas({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const usuarioId = sesion?.user.id;
  const [vacunas, setVacunas] = useState<Vacuna[]>([]);
  // Usuario al que pertenecen los datos en memoria; mientras no coincide con la sesión, se está cargando.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const aplicar = useCallback((r: Awaited<ReturnType<typeof leerVacunas>>) => {
    if ('error' in r) setError(r.error);
    else {
      setVacunas(r.vacunas);
      setError(null);
    }
    setCargadoDe(usuarioId ?? null);
  }, [usuarioId]);

  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    leerVacunas().then((r) => vigente && aplicar(r));
    return () => {
      vigente = false;
    };
  }, [usuarioId, aplicar]);

  const recargar = useCallback(async () => {
    if (usuarioId) aplicar(await leerVacunas());
  }, [usuarioId, aplicar]);

  const agregar = useCallback(
    async (v: NuevaVacuna) => {
      const detalle = [v.clinica, v.lote && `Lote ${v.lote}`].filter(Boolean).join(' · ');
      const filas = [
        { mascota_id: v.mascotaId, nombre: v.nombre, estado: 'aplicada', fecha: v.aplicacion, detalle: detalle || null },
      ];
      // La próxima dosis queda como un registro programado, con recordatorio.
      if (v.proxima) {
        filas.push({
          mascota_id: v.mascotaId,
          nombre: v.nombre,
          estado: 'proxima',
          fecha: v.proxima,
          detalle: 'Refuerzo',
        });
      }
      const { error: e } = await supabase
        .from('vacunas')
        .insert(filas.map((f) => ({ ...f, recordatorio: f.estado === 'proxima' })));
      if (e) return { error: 'No pudimos guardar la vacuna. Inténtalo de nuevo.' };
      aplicar(await leerVacunas());
      return {};
    },
    [aplicar],
  );

  const actualizar = useCallback(
    async (id: string, c: CambiosVacuna) => {
      const { error: e } = await supabase
        .from('vacunas')
        .update({
          nombre: c.nombre,
          fecha: c.fecha,
          detalle: c.detalle || null,
          estado: c.estado,
          // Una dosis ya aplicada no necesita aviso.
          recordatorio: c.estado === 'proxima',
        })
        .eq('id', id);
      if (e) return { error: 'No pudimos guardar los cambios. Inténtalo de nuevo.' };
      aplicar(await leerVacunas());
      return {};
    },
    [aplicar],
  );

  const eliminar = useCallback(
    async (id: string) => {
      const { error: e } = await supabase.from('vacunas').delete().eq('id', id);
      if (e) return { error: 'No pudimos eliminar la vacuna. Inténtalo de nuevo.' };
      aplicar(await leerVacunas());
      return {};
    },
    [aplicar],
  );

  const valor = useMemo<Contexto>(() => {
    const listo = !!usuarioId && cargadoDe === usuarioId;
    const lista = listo ? vacunas : [];
    return {
      vacunas: lista,
      cargando: !!usuarioId && !listo,
      error: listo ? error : null,
      recargar,
      vacunasDe: (id) => lista.filter((x) => x.mascotaId === id),
      agregar,
      actualizar,
      eliminar,
    };
  }, [usuarioId, vacunas, cargadoDe, error, recargar, agregar, actualizar, eliminar]);

  return <ContextoVacunas.Provider value={valor}>{children}</ContextoVacunas.Provider>;
}

export function useVacunas() {
  const ctx = useContext(ContextoVacunas);
  if (!ctx) throw new Error('useVacunas debe usarse dentro de <ProveedorVacunas>');
  return ctx;
}
