import { aIsoLocal, deIso, diaYMes, fechaCorta, fechaLargaConAnio, hoyIso, sumarDias } from '@/lib/fechas';

export type Medicamento = {
  /** Vacío mientras es un borrador del formulario de nueva consulta. */
  id?: string;
  nombre: string;
  dosis: string;
  estado: 'En curso' | 'Terminado';
  /** Última fecha del tratamiento si se conoce la duración, "2026-11-11". */
  terminaIso?: string;
  inicioIso?: string;
  duracionDias?: number;
  frecuenciaHoras?: number;
  /** Hora de la primera toma, "08:00". */
  primeraToma?: string;
  recordatorio?: boolean;
};

export type TipoExamen = 'Sangre' | 'Orina' | 'Heces' | 'Rayos X' | 'Ultrasonido' | 'Otro';

export type Examen = {
  nombre: string;
  tipo: TipoExamen;
  resultado: string;
  adjunto: boolean;
};

export type Archivo = { id: string; nombre: string; path: string };

export type Consulta = {
  id: string;
  mascotaId: string;
  fechaIso: string;
  dia: string;
  mes: string;
  anio: number;
  fechaLarga: string;
  motivo: string;
  veterinario: string;
  clinica: string;
  peso: string;
  diagnostico: string;
  medicamentos: Medicamento[];
  examenes: Examen[];
  archivos: number;
  listaArchivos: Archivo[];
  /** Valores sin formatear, para el formulario de edición. */
  pesoKg: number | null;
  proximaCitaIso?: string;
  proximaCita?: { titulo: string; fecha: string };
};

export const tiposExamen: TipoExamen[] = ['Sangre', 'Orina', 'Heces', 'Rayos X', 'Ultrasonido', 'Otro'];

/** Filas de Supabase: consulta con sus medicamentos, exámenes y archivos anidados. */
export type FilaConsulta = {
  id: string;
  mascota_id: string;
  fecha: string;
  motivo: string;
  veterinario: string | null;
  clinica: string | null;
  peso_kg: number | null;
  diagnostico: string | null;
  proxima_cita_titulo: string | null;
  proxima_cita_en: string | null;
  medicamentos: {
    id: string;
    nombre: string;
    dosis: string | null;
    duracion_dias: number | null;
    frecuencia_horas: number | null;
    inicio: string | null;
    primera_toma: string | null;
    recordatorio: boolean;
    estado: 'En curso' | 'Terminado';
  }[];
  examenes: { nombre: string; tipo: TipoExamen; resultado: string | null; archivo_path: string | null }[];
  archivos_consulta: Archivo[];
};

/** "Examen de sangre", "Rayos X"... */
export function nombreExamen(tipo: TipoExamen) {
  return tipo === 'Rayos X' || tipo === 'Ultrasonido' || tipo === 'Otro' ? tipo : `Examen de ${tipo.toLowerCase()}`;
}

/** Saca "5 días" / "1 semana" del texto libre de la dosis; null si no hay duración. */
export function duracionEnDias(texto: string) {
  const d = /(\d+)\s*d[ií]as?/i.exec(texto);
  if (d) return Number(d[1]);
  const s = /(\d+)\s*semanas?/i.exec(texto);
  return s ? Number(s[1]) * 7 : null;
}

function aMedicamento(m: FilaConsulta['medicamentos'][number]): Medicamento {
  const terminaIso = m.inicio && m.duracion_dias ? sumarDias(m.inicio, m.duracion_dias - 1) : undefined;
  // Con duración conocida, el tratamiento termina solo al pasar su última fecha.
  const estado = terminaIso && terminaIso < hoyIso() ? 'Terminado' : m.estado;
  return {
    id: m.id,
    nombre: m.nombre,
    dosis: m.dosis ?? '',
    estado,
    terminaIso,
    inicioIso: m.inicio ?? undefined,
    duracionDias: m.duracion_dias ?? undefined,
    frecuenciaHoras: m.frecuencia_horas ?? undefined,
    primeraToma: m.primera_toma?.slice(0, 5),
    recordatorio: m.recordatorio,
  };
}

export function aConsulta(f: FilaConsulta): Consulta {
  const [dia, mes] = diaYMes(f.fecha);
  const peso = f.peso_kg != null ? `${Number(f.peso_kg)} kg` : '—';
  let proximaCita: Consulta['proximaCita'];
  let proximaCitaIso: string | undefined;
  if (f.proxima_cita_en) {
    const iso = aIsoLocal(new Date(f.proxima_cita_en));
    proximaCitaIso = iso;
    proximaCita = {
      titulo: f.proxima_cita_titulo || 'Próxima cita',
      fecha: fechaLargaConAnio(iso),
    };
  }
  return {
    id: f.id,
    mascotaId: f.mascota_id,
    fechaIso: f.fecha,
    dia,
    mes,
    anio: deIso(f.fecha).getFullYear(),
    fechaLarga: fechaLargaConAnio(f.fecha),
    motivo: f.motivo,
    veterinario: f.veterinario ?? '',
    clinica: f.clinica ?? '',
    peso,
    diagnostico: f.diagnostico ?? '',
    medicamentos: f.medicamentos.map(aMedicamento),
    examenes: f.examenes.map((e) => ({
      nombre: e.nombre,
      tipo: e.tipo,
      resultado: e.resultado || 'Sin resultado registrado',
      adjunto: !!e.archivo_path,
    })),
    archivos: f.archivos_consulta.length,
    listaArchivos: f.archivos_consulta,
    pesoKg: f.peso_kg != null ? Number(f.peso_kg) : null,
    proximaCitaIso,
    proximaCita,
  };
}

/** Nombre corto del veterinario y clínica, como en las tarjetas del historial. */
export function lugarDe(c: Consulta) {
  if (!c.clinica) return c.veterinario || 'Sin veterinario';
  const corto = c.veterinario.replace(/^(Dra?\.) \S+ /, '$1 ');
  if (!c.veterinario || c.clinica.startsWith('Hospital')) return c.clinica;
  return `${corto} · ${c.clinica}`;
}

/** Medicamentos en curso de todas las consultas, para el aviso "Tratamiento en curso". */
export function tratamientoEnCurso(consultas: Consulta[]) {
  const activos = consultas.flatMap((c) =>
    c.medicamentos.filter((m) => m.estado === 'En curso').map((m) => ({ consultaId: c.id, ...m })),
  );
  if (activos.length === 0) return null;
  const nombres = [...new Set(activos.map((m) => m.nombre.split(' ')[0]))];
  const fin = activos.map((m) => m.terminaIso).filter((x): x is string => !!x).sort().pop();
  const lista = nombres.length > 2 ? `${nombres.slice(0, 2).join(', ')} y más` : nombres.join(' y ');
  return {
    consultaId: activos[0].consultaId,
    resumen: fin ? `${lista} · termina el ${fechaCorta(fin).slice(0, -5)}` : lista,
  };
}
