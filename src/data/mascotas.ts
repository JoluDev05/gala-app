import type { ImageSourcePropType } from 'react-native';

import type { ColorCirculo } from '@/components/CirculoIcono';

/** Mascota tal como la muestran las pantallas (textos ya formateados). */
export type Mascota = {
  id: string;
  nombre: string;
  raza: string;
  sexo: 'Hembra' | 'Macho';
  edad: string;
  peso: string;
  altura: string;
  /** Si no hay foto se muestra un círculo del color indicado. */
  foto?: ImageSourcePropType;
  color: ColorCirculo;
  esterilizada: boolean;
  nacimiento: string;
  pelaje: string;
  microchip: string;
  veterinario: string;
  /** Valores sin formatear, para rellenar el formulario de edición. */
  nacimientoIso: string | null;
  pesoKg: number | null;
  alturaCm: number | null;
  fotoPath: string | null;
  fotoUrl?: string;
};

/** Fila de la tabla `mascotas` en Supabase. */
export type FilaMascota = {
  id: string;
  nombre: string;
  raza: string | null;
  sexo: 'Hembra' | 'Macho' | null;
  nacimiento: string | null; // "2016-09-07"
  peso_kg: number | null;
  altura_cm: number | null;
  pelaje: string | null;
  microchip: string | null;
  esterilizada: boolean;
  veterinario: string | null;
  color: ColorCirculo;
  foto_path: string | null;
};

const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const SIN_DATO = '—';

function fechaDe(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function formatearFecha(iso: string | null) {
  if (!iso) return SIN_DATO;
  const f = fechaDe(iso);
  return `${f.getDate()} ${MESES[f.getMonth()]} ${f.getFullYear()}`;
}

export function calcularEdad(iso: string | null, hoy = new Date()) {
  if (!iso) return SIN_DATO;
  const n = fechaDe(iso);
  let meses = (hoy.getFullYear() - n.getFullYear()) * 12 + hoy.getMonth() - n.getMonth();
  if (hoy.getDate() < n.getDate()) meses -= 1;
  if (meses < 0) return SIN_DATO;
  if (meses < 12) return meses === 1 ? '1 mes' : `${meses} meses`;
  const anios = Math.floor(meses / 12);
  return anios === 1 ? '1 año' : `${anios} años`;
}

const numero = (n: number) => String(Number(n));

export function aMascota(fila: FilaMascota, urlFoto?: string): Mascota {
  return {
    id: fila.id,
    nombre: fila.nombre,
    raza: fila.raza || 'Sin raza',
    sexo: fila.sexo ?? 'Hembra',
    edad: calcularEdad(fila.nacimiento),
    peso: fila.peso_kg != null ? `${numero(fila.peso_kg)} kg` : SIN_DATO,
    altura: fila.altura_cm != null ? `${numero(fila.altura_cm)} cm` : SIN_DATO,
    foto: urlFoto ? { uri: urlFoto } : undefined,
    color: fila.color,
    esterilizada: fila.esterilizada,
    nacimiento: formatearFecha(fila.nacimiento),
    pelaje: fila.pelaje || SIN_DATO,
    microchip: fila.microchip || SIN_DATO,
    veterinario: fila.veterinario || SIN_DATO,
    nacimientoIso: fila.nacimiento,
    pesoKg: fila.peso_kg != null ? Number(fila.peso_kg) : null,
    alturaCm: fila.altura_cm != null ? Number(fila.altura_cm) : null,
    fotoPath: fila.foto_path,
    fotoUrl: urlFoto,
  };
}
