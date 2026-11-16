import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';

import { useSesion } from '@/auth/sesion';
import {
  aConsulta,
  duracionEnDias,
  nombreExamen,
  type Consulta,
  type FilaConsulta,
  type TipoExamen,
} from '@/data/consultas';
import { hoyIso } from '@/lib/fechas';
import { subirArchivo } from '@/lib/almacenamiento';
import { supabase } from '@/lib/supabase';

const BUCKET_DOCUMENTOS = 'documentos';

export type ArchivoLocal = { uri: string; nombre: string; tipo?: string };

export type CambiosConsulta = Pick<
  NuevaConsulta,
  'fecha' | 'veterinario' | 'motivo' | 'diagnostico' | 'pesoKg' | 'proximaCita'
>;

export type NuevoMedicamento = {
  nombre: string;
  /** Lo que se da en cada toma, "1 tableta". */
  dosis: string;
  frecuenciaHoras: number;
  duracionDias: number;
  /** Primera toma de hoy, "08:00". */
  primeraToma: string;
  recordatorio: boolean;
};

export type NuevaConsulta = {
  mascotaId: string;
  fecha: string;
  veterinario: string;
  motivo: string;
  diagnostico: string;
  pesoKg: number | null;
  proximaCita: string | null;
  medicamentos: { nombre: string; dosis: string }[];
  examenes: TipoExamen[];
  archivos: ArchivoLocal[];
};

type Contexto = {
  consultas: Consulta[];
  cargando: boolean;
  error: string | null;
  /** Vuelve a leer todo desde la base (por ejemplo, tras borrar una mascota). */
  recargar: () => Promise<void>;
  consultasDe: (mascotaId: string | undefined) => Consulta[];
  agregar: (c: NuevaConsulta) => Promise<{ error?: string }>;
  agregarMedicamento: (consultaId: string, m: NuevoMedicamento) => Promise<{ error?: string }>;
  /** Edita los datos básicos; medicamentos, exámenes y archivos se gestionan aparte. */
  actualizar: (id: string, c: CambiosConsulta) => Promise<{ error?: string }>;
  /** Borra la consulta con sus medicamentos, exámenes y archivos (también de Storage). */
  eliminar: (id: string) => Promise<{ error?: string }>;
  actualizarMedicamento: (id: string, m: NuevoMedicamento) => Promise<{ error?: string }>;
  terminarMedicamento: (id: string) => Promise<{ error?: string }>;
  eliminarMedicamento: (id: string) => Promise<{ error?: string }>;
  eliminarArchivo: (archivo: { id: string; path: string }) => Promise<{ error?: string }>;
  /** URL temporal para abrir un archivo adjunto. */
  urlArchivo: (path: string) => Promise<string | null>;
};

const ContextoConsultas = createContext<Contexto | null>(null);

async function leerConsultas(): Promise<{ consultas: Consulta[] } | { error: string }> {
  const { data, error } = await supabase
    .from('consultas')
    .select(
      '*, medicamentos(id, nombre, dosis, duracion_dias, frecuencia_horas, inicio, primera_toma, recordatorio, estado), examenes(nombre, tipo, resultado, archivo_path), archivos_consulta(id, nombre, path)',
    )
    .order('fecha', { ascending: false })
    .overrideTypes<FilaConsulta[], { merge: false }>();
  if (error || !data) return { error: 'No pudimos cargar el historial médico.' };
  return { consultas: data.map(aConsulta) };
}

/** Nombre seguro para la ruta del archivo en el bucket. */
const limpiarNombre = (n: string) => n.normalize('NFD').replace(/[^\w.\-]+/g, '_');

export function ProveedorConsultas({ children }: { children: ReactNode }) {
  const { sesion } = useSesion();
  const usuarioId = sesion?.user.id;
  const [consultas, setConsultas] = useState<Consulta[]>([]);
  // Usuario al que pertenecen los datos en memoria; mientras no coincide con la sesión, se está cargando.
  const [cargadoDe, setCargadoDe] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const aplicar = useCallback((r: Awaited<ReturnType<typeof leerConsultas>>) => {
    if ('error' in r) setError(r.error);
    else {
      setConsultas(r.consultas);
      setError(null);
    }
    setCargadoDe(usuarioId ?? null);
  }, [usuarioId]);

  useEffect(() => {
    if (!usuarioId) return;
    let vigente = true;
    leerConsultas().then((r) => vigente && aplicar(r));
    return () => {
      vigente = false;
    };
  }, [usuarioId, aplicar]);

  const recargar = useCallback(async () => {
    if (usuarioId) aplicar(await leerConsultas());
  }, [usuarioId, aplicar]);

  const agregar = useCallback(
    async (c: NuevaConsulta) => {
      if (!usuarioId) return { error: 'Inicia sesión para continuar.' };
      const fallo = { error: 'No pudimos guardar la consulta. Inténtalo de nuevo.' };

      const { data, error: e } = await supabase
        .from('consultas')
        .insert({
          mascota_id: c.mascotaId,
          fecha: c.fecha,
          motivo: c.motivo,
          veterinario: c.veterinario || null,
          diagnostico: c.diagnostico || null,
          peso_kg: c.pesoKg,
          proxima_cita_titulo: c.proximaCita ? 'Cita de seguimiento' : null,
          // Mediodía local: así la fecha no cambia de día por la zona horaria.
          proxima_cita_en: c.proximaCita ? new Date(`${c.proximaCita}T12:00:00`).toISOString() : null,
        })
        .select('id')
        .single();
      if (e || !data) return fallo;
      const consultaId: string = data.id;
      const subidos: string[] = [];

      // Si algo falla más adelante se borra la consulta (y sus hijos en cascada) y los archivos subidos.
      const deshacer = async () => {
        if (subidos.length) await supabase.storage.from(BUCKET_DOCUMENTOS).remove(subidos);
        await supabase.from('consultas').delete().eq('id', consultaId);
        return fallo;
      };

      if (c.medicamentos.length) {
        const { error: em } = await supabase.from('medicamentos').insert(
          c.medicamentos.map((m) => {
            const dias = duracionEnDias(m.dosis);
            return {
              consulta_id: consultaId,
              nombre: m.nombre,
              dosis: m.dosis || null,
              duracion_dias: dias,
              inicio: dias ? c.fecha : null,
              estado: 'En curso',
            };
          }),
        );
        if (em) return deshacer();
      }

      if (c.examenes.length) {
        const { error: ee } = await supabase
          .from('examenes')
          .insert(c.examenes.map((tipo) => ({ consulta_id: consultaId, nombre: nombreExamen(tipo), tipo })));
        if (ee) return deshacer();
      }

      if (c.archivos.length) {
        const filas: { consulta_id: string; nombre: string; path: string }[] = [];
        for (const [i, a] of c.archivos.entries()) {
          const path = `${usuarioId}/${consultaId}/${Date.now()}-${i}-${limpiarNombre(a.nombre)}`;
          const subida = await subirArchivo(BUCKET_DOCUMENTOS, path, a.uri, a.tipo || 'application/octet-stream');
          if (!subida) return deshacer();
          subidos.push(path);
          filas.push({ consulta_id: consultaId, nombre: a.nombre, path });
        }
        const { error: ea } = await supabase.from('archivos_consulta').insert(filas);
        if (ea) return deshacer();
      }

      aplicar(await leerConsultas());
      return {};
    },
    [usuarioId, aplicar],
  );

  const agregarMedicamento = useCallback(
    async (consultaId: string, m: NuevoMedicamento) => {
      const { error: e } = await supabase.from('medicamentos').insert({
        consulta_id: consultaId,
        nombre: m.nombre,
        dosis: `${m.dosis} cada ${m.frecuenciaHoras} h · ${m.duracionDias} ${m.duracionDias === 1 ? 'día' : 'días'}`,
        frecuencia_horas: m.frecuenciaHoras,
        duracion_dias: m.duracionDias,
        inicio: hoyIso(),
        primera_toma: m.primeraToma,
        estado: 'En curso',
        recordatorio: m.recordatorio,
      });
      if (e) return { error: 'No pudimos guardar el medicamento. Inténtalo de nuevo.' };
      aplicar(await leerConsultas());
      return {};
    },
    [aplicar],
  );

  const guardarCambios = useCallback(
    async (consulta: () => PromiseLike<{ error: unknown }>, mensajeError: string) => {
      const { error: e } = await consulta();
      if (e) return { error: mensajeError };
      aplicar(await leerConsultas());
      return {};
    },
    [aplicar],
  );

  const actualizar = useCallback(
    (id: string, c: CambiosConsulta) =>
      guardarCambios(
        () =>
          supabase
            .from('consultas')
            .update({
              fecha: c.fecha,
              motivo: c.motivo,
              veterinario: c.veterinario || null,
              diagnostico: c.diagnostico || null,
              peso_kg: c.pesoKg,
              proxima_cita_titulo: c.proximaCita ? 'Cita de seguimiento' : null,
              proxima_cita_en: c.proximaCita ? new Date(`${c.proximaCita}T12:00:00`).toISOString() : null,
            })
            .eq('id', id),
        'No pudimos guardar los cambios. Inténtalo de nuevo.',
      ),
    [guardarCambios],
  );

  const eliminar = useCallback(
    async (id: string) => {
      const rutas = consultas.find((c) => c.id === id)?.listaArchivos.map((a) => a.path) ?? [];
      const r = await guardarCambios(
        () => supabase.from('consultas').delete().eq('id', id),
        'No pudimos eliminar la consulta. Inténtalo de nuevo.',
      );
      // Los archivos de Storage no se borran en cascada: se quitan una vez borrada la consulta.
      if (!r.error && rutas.length) await supabase.storage.from(BUCKET_DOCUMENTOS).remove(rutas);
      return r;
    },
    [consultas, guardarCambios],
  );

  const actualizarMedicamento = useCallback(
    (id: string, m: NuevoMedicamento) =>
      guardarCambios(
        () =>
          supabase
            .from('medicamentos')
            .update({
              nombre: m.nombre,
              dosis: `${m.dosis} cada ${m.frecuenciaHoras} h · ${m.duracionDias} ${m.duracionDias === 1 ? 'día' : 'días'}`,
              frecuencia_horas: m.frecuenciaHoras,
              duracion_dias: m.duracionDias,
              primera_toma: m.primeraToma,
              recordatorio: m.recordatorio,
            })
            .eq('id', id),
        'No pudimos guardar los cambios. Inténtalo de nuevo.',
      ),
    [guardarCambios],
  );

  const terminarMedicamento = useCallback(
    (id: string) =>
      guardarCambios(
        () => supabase.from('medicamentos').update({ estado: 'Terminado' }).eq('id', id),
        'No pudimos actualizar el medicamento. Inténtalo de nuevo.',
      ),
    [guardarCambios],
  );

  const eliminarMedicamento = useCallback(
    (id: string) =>
      guardarCambios(
        () => supabase.from('medicamentos').delete().eq('id', id),
        'No pudimos eliminar el medicamento. Inténtalo de nuevo.',
      ),
    [guardarCambios],
  );

  const eliminarArchivo = useCallback(
    async (a: { id: string; path: string }) => {
      const r = await guardarCambios(
        () => supabase.from('archivos_consulta').delete().eq('id', a.id),
        'No pudimos eliminar el archivo. Inténtalo de nuevo.',
      );
      if (!r.error) await supabase.storage.from(BUCKET_DOCUMENTOS).remove([a.path]);
      return r;
    },
    [guardarCambios],
  );

  const urlArchivo = useCallback(async (path: string) => {
    const { data } = await supabase.storage.from(BUCKET_DOCUMENTOS).createSignedUrl(path, 300);
    return data?.signedUrl ?? null;
  }, []);

  const valor = useMemo<Contexto>(() => {
    const listo = !!usuarioId && cargadoDe === usuarioId;
    const lista = listo ? consultas : [];
    return {
      consultas: lista,
      cargando: !!usuarioId && !listo,
      error: listo ? error : null,
      recargar,
      consultasDe: (id) => lista.filter((x) => x.mascotaId === id),
      agregar,
      agregarMedicamento,
      actualizar,
      eliminar,
      actualizarMedicamento,
      terminarMedicamento,
      eliminarMedicamento,
      eliminarArchivo,
      urlArchivo,
    };
  }, [
    usuarioId,
    consultas,
    cargadoDe,
    error,
    recargar,
    agregar,
    agregarMedicamento,
    actualizar,
    eliminar,
    actualizarMedicamento,
    terminarMedicamento,
    eliminarMedicamento,
    eliminarArchivo,
    urlArchivo,
  ]);

  return <ContextoConsultas.Provider value={valor}>{children}</ContextoConsultas.Provider>;
}

export function useConsultas() {
  const ctx = useContext(ContextoConsultas);
  if (!ctx) throw new Error('useConsultas debe usarse dentro de <ProveedorConsultas>');
  return ctx;
}
