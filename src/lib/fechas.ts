const MESES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const MESES_LARGOS = [
  'enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio',
  'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre',
];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];

/** "2016-09-07" -> fecha local a medianoche (sin saltos de zona horaria). */
export function deIso(iso: string) {
  const [a, m, d] = iso.split('-').map(Number);
  return new Date(a, m - 1, d);
}

export function aIsoLocal(f: Date) {
  return `${f.getFullYear()}-${String(f.getMonth() + 1).padStart(2, '0')}-${String(f.getDate()).padStart(2, '0')}`;
}

export const hoyIso = () => aIsoLocal(new Date());

/** "7 sep 2016" */
export function fechaCorta(iso: string) {
  const f = deIso(iso);
  return `${f.getDate()} ${MESES[f.getMonth()]} ${f.getFullYear()}`;
}

/** "Miércoles 18 de noviembre" */
export function fechaLarga(iso: string) {
  const f = deIso(iso);
  const dia = DIAS[f.getDay()];
  return `${dia[0].toUpperCase()}${dia.slice(1)} ${f.getDate()} de ${MESES_LARGOS[f.getMonth()]}`;
}

/** Días de calendario entre hoy y la fecha (negativo si ya pasó). */
export function diasHasta(iso: string, hoy = new Date()) {
  const base = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
  return Math.round((deIso(iso).getTime() - base.getTime()) / 86_400_000);
}

/**
 * "7 / 9 / 2016" -> "2016-09-07". Devuelve null si no es una fecha real,
 * es anterior a 1990 o (salvo que `futura`) es posterior a hoy.
 */
export function textoAIso(texto: string, { futura = false }: { futura?: boolean } = {}) {
  const partes = texto.split(/[\s/.\-]+/).filter(Boolean).map(Number);
  if (partes.length !== 3 || partes.some((n) => !Number.isInteger(n))) return null;
  const [d, m, a] = partes;
  const f = new Date(a, m - 1, d);
  const valida = f.getFullYear() === a && f.getMonth() === m - 1 && f.getDate() === d;
  if (!valida || a < 1990 || (!futura && f > new Date())) return null;
  return aIsoLocal(f);
}

/** "2026-11-09" -> "09 / 11 / 2026", el formato de los campos de fecha. */
export function isoATexto(iso: string) {
  const [a, m, d] = iso.split('-');
  return `${d} / ${m} / ${a}`;
}

/** "7:30" o "07.30" -> [7, 30]; null si no es una hora válida. */
export function textoAHora(texto: string): [number, number] | null {
  const m = /^\s*(\d{1,2})\s*[:.hH]\s*(\d{2})\s*$/.exec(texto);
  if (!m) return null;
  const h = Number(m[1]);
  const min = Number(m[2]);
  return h < 24 && min < 60 ? [h, min] : null;
}

export const dosDigitos = (n: number) => String(n).padStart(2, '0');

/** "Viernes 6 de noviembre de 2026" */
export function fechaLargaConAnio(iso: string) {
  return `${fechaLarga(iso)} de ${deIso(iso).getFullYear()}`;
}

/** Suma días a una fecha "2026-11-06" y devuelve otra fecha ISO. */
export function sumarDias(iso: string, dias: number) {
  const f = deIso(iso);
  f.setDate(f.getDate() + dias);
  return aIsoLocal(f);
}

/** "06", "Nov" para el calendario de las tarjetas. */
export function diaYMes(iso: string): [string, string] {
  const f = deIso(iso);
  const mes = MESES[f.getMonth()];
  return [dosDigitos(f.getDate()), `${mes[0].toUpperCase()}${mes.slice(1)}`];
}
