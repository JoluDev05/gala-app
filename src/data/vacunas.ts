import { deIso, diasHasta, fechaCorta } from '@/lib/fechas';

export type EstadoVacuna = 'aplicada' | 'proxima' | 'vencida';

/** Vacuna tal como la muestra la cartilla (fecha y detalle ya formateados). */
export type Vacuna = {
  id: string;
  mascotaId: string;
  nombre: string;
  estado: EstadoVacuna;
  fecha: string;
  /** Fecha real "2026-11-18", para ordenar y calcular cuánto falta. */
  fechaIso: string;
  detalle: string;
  /** Valores guardados, para el formulario de edición. */
  detalleGuardado: string;
  estadoGuardado: 'aplicada' | 'proxima';
};

/** Fila de la tabla `vacunas` en Supabase. */
export type FilaVacuna = {
  id: string;
  mascota_id: string;
  nombre: string;
  estado: 'aplicada' | 'proxima' | 'vencida';
  fecha: string;
  detalle: string | null;
};

export function aVacuna(f: FilaVacuna, hoy = new Date()): Vacuna {
  // "Vencida" no se guarda: una dosis programada cuya fecha ya pasó se considera vencida.
  const estado: EstadoVacuna =
    f.estado === 'aplicada' ? 'aplicada' : diasHasta(f.fecha, hoy) < 0 ? 'vencida' : 'proxima';
  const corta = fechaCorta(f.fecha);
  const fecha =
    estado === 'aplicada' ? `Aplicada el ${corta}` : estado === 'vencida' ? `Venció el ${corta}` : `Programada: ${corta}`;
  const detalle = f.detalle || (estado === 'vencida' ? 'Agenda una cita con tu veterinario' : '');
  return {
    id: f.id,
    mascotaId: f.mascota_id,
    nombre: f.nombre,
    estado,
    fecha,
    fechaIso: f.fecha,
    detalle,
    detalleGuardado: f.detalle ?? '',
    estadoGuardado: f.estado === 'aplicada' ? 'aplicada' : 'proxima',
  };
}

export function resumir(vacunas: Vacuna[]) {
  const cuenta = (e: EstadoVacuna) => vacunas.filter((v) => v.estado === e).length;
  return { aplicadas: cuenta('aplicada'), proximas: cuenta('proxima'), vencidas: cuenta('vencida') };
}

/** La dosis programada más cercana que aún no vence. */
export function proximaDosis(vacunas: Vacuna[]) {
  return vacunas
    .filter((v) => v.estado === 'proxima')
    .sort((a, b) => deIso(a.fechaIso).getTime() - deIso(b.fechaIso).getTime())[0];
}
