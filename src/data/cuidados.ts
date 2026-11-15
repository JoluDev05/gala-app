import type { ColorCirculo } from '@/components/CirculoIcono';
import type { NombreIcono } from '@/components/Icono';
import { aIsoLocal, dosDigitos } from '@/lib/fechas';

export type TipoCuidado = 'paseo' | 'comida' | 'juntos';

/** Registro de cuidado tal como lo muestran las pantallas. */
export type Cuidado = {
  id: string;
  mascotaId: string;
  tipo: TipoCuidado;
  titulo: string;
  /** Día local del registro, "2026-11-09". */
  dia: string;
  ocurridoEn: Date;
  detalle: string;
  valor?: string;
  subvalor?: string;
  /** Cantidades numéricas (0 si no se registraron), para los totales del día. */
  km: number;
  minutos: number;
  gramos: number;
  /** Notas del usuario sin formatear, para el formulario de edición. */
  notas: string;
};

/** Fila de la tabla `cuidados` en Supabase. */
export type FilaCuidado = {
  id: string;
  mascota_id: string;
  tipo: TipoCuidado;
  titulo: string;
  ocurrido_en: string;
  detalle: string | null;
  distancia_km: number | null;
  duracion_min: number | null;
  cantidad_g: number | null;
};

/** Ícono, color y nombre de cada tipo de cuidado. */
export const tiposCuidado: Record<
  TipoCuidado,
  { icono: NombreIcono; color: ColorCirculo; nombre: string; filtro: string }
> = {
  paseo: { icono: 'huella', color: 'azul', nombre: 'Paseo', filtro: 'Paseos' },
  comida: { icono: 'comida', color: 'amarillo', nombre: 'Comida', filtro: 'Comida' },
  juntos: { icono: 'sonrisa', color: 'rosa', nombre: 'Tiempo juntos', filtro: 'Juntos' },
};

const num = (n: number) => String(Number(n));

export const horaDe = (f: Date) => `${dosDigitos(f.getHours())}:${dosDigitos(f.getMinutes())}`;

/** Título automático según el tipo y la hora ("Paseo matutino", "Cena"...). */
export function tituloAutomatico(tipo: TipoCuidado, hora: number, notas: string) {
  if (tipo === 'paseo') return hora < 12 ? 'Paseo matutino' : hora < 19 ? 'Paseo de la tarde' : 'Paseo nocturno';
  if (tipo === 'comida') return hora < 11 ? 'Desayuno' : hora < 17 ? 'Comida' : 'Cena';
  return notas || 'Tiempo juntos';
}

export function aCuidado(f: FilaCuidado): Cuidado {
  const cuando = new Date(f.ocurrido_en);
  const hora = horaDe(cuando);
  let valor: string | undefined;
  let subvalor: string | undefined;
  if (f.tipo === 'paseo') {
    valor = f.distancia_km != null ? `${num(f.distancia_km)} km` : undefined;
    subvalor = f.duracion_min != null ? `${f.duracion_min} min` : undefined;
    if (!valor) [valor, subvalor] = [subvalor, undefined];
  } else if (f.tipo === 'comida') {
    valor = f.cantidad_g != null ? `${f.cantidad_g} g` : undefined;
  } else {
    valor = f.duracion_min != null ? `${f.duracion_min} min` : undefined;
  }
  return {
    id: f.id,
    mascotaId: f.mascota_id,
    tipo: f.tipo,
    titulo: f.titulo,
    dia: aIsoLocal(cuando),
    ocurridoEn: cuando,
    detalle: f.detalle ? `${hora} · ${f.detalle}` : hora,
    valor,
    subvalor,
    km: Number(f.distancia_km ?? 0),
    minutos: Number(f.duracion_min ?? 0),
    gramos: Number(f.cantidad_g ?? 0),
    // En "Tiempo juntos" las notas son el título.
    notas: f.tipo === 'juntos' ? (f.titulo === 'Tiempo juntos' ? '' : f.titulo) : (f.detalle ?? ''),
  };
}

/** Totales del día para los cuadros de resumen de Cuidados. */
export function resumenDelDia(cuidados: Cuidado[], dia: string) {
  const deHoy = cuidados.filter((c) => c.dia === dia);
  const suma = (tipo: TipoCuidado, campo: 'km' | 'minutos') =>
    deHoy.filter((c) => c.tipo === tipo).reduce((s, c) => s + c[campo], 0);
  return [
    { tipo: 'paseo' as const, valor: `${Math.round(suma('paseo', 'km') * 10) / 10} km`, etiqueta: 'Paseos' },
    { tipo: 'comida' as const, valor: String(deHoy.filter((c) => c.tipo === 'comida').length), etiqueta: 'Comidas' },
    { tipo: 'juntos' as const, valor: `${suma('juntos', 'minutos')} min`, etiqueta: 'Juntos' },
  ];
}
