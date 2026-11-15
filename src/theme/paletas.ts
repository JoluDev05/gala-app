/**
 * Paletas de Gala. Son los modos "Terracota" y "Original" de la colección
 * "Color" en Figma. Para cambiar la paleta por defecto, edita PALETA_INICIAL.
 */
const base = {
  fondo: '#FBF6EC',
  superficie: '#FFFDF7',
  suave: '#F3ECDD',
  tinta: '#1E1C19',
  'tinta-suave': '#6A6458',
  borde: '#1E1C19',
  verde: '#77D5AE',
  azul: '#8DB3F5',
  amarillo: '#F4CF7E',
  rosa: '#F2B3C0',
  exito: '#127A4B',
  'exito-fondo': '#DDF3E7',
  aviso: '#9A5B00',
  'aviso-fondo': '#FBEBC8',
  peligro: '#B3261E',
  'peligro-fondo': '#F9DEDA',
};

export const paletas = {
  terracota: {
    ...base,
    marca: '#B4532F',
    acento: '#F6DDD2',
    enlace: '#9A4426',
    'sobre-marca': '#FFF8F1',
    'borde-suave': '#E3D2C3',
  },
  original: {
    ...base,
    marca: '#1E1C19',
    acento: '#E8E1CD',
    enlace: '#127A4B',
    'sobre-marca': '#FBF6EC',
    'borde-suave': '#DDD4C1',
  },
};

export type NombrePaleta = keyof typeof paletas;
export type Colores = (typeof paletas)[NombrePaleta];
export type NombreColor = keyof Colores;

export const PALETA_INICIAL: NombrePaleta = 'terracota';
