/**
 * Tokens de diseño de Gala (los mismos que las variables de Figma).
 * Los colores apuntan a variables CSS que se definen según la paleta activa
 * en src/theme/paletas.ts, así que cambiar de paleta no requiere tocar clases.
 */
const color = (nombre) => `rgb(var(--color-${nombre}) / <alpha-value>)`;

/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  presets: [require('nativewind/preset')],
  theme: {
    extend: {
      colors: {
        // Fondos (color/bg/*)
        fondo: color('fondo'),
        superficie: color('superficie'),
        suave: color('suave'),
        acento: color('acento'),
        marca: color('marca'),
        // Texto (color/text/*)
        tinta: color('tinta'),
        'tinta-suave': color('tinta-suave'),
        'sobre-marca': color('sobre-marca'),
        enlace: color('enlace'),
        // Bordes (color/border/*)
        borde: color('borde'),
        'borde-suave': color('borde-suave'),
        // Categorías (color/accent/*)
        verde: color('verde'),
        azul: color('azul'),
        amarillo: color('amarillo'),
        rosa: color('rosa'),
        // Estados (color/status/*)
        exito: color('exito'),
        'exito-fondo': color('exito-fondo'),
        aviso: color('aviso'),
        'aviso-fondo': color('aviso-fondo'),
        peligro: color('peligro'),
        'peligro-fondo': color('peligro-fondo'),
      },
      borderRadius: {
        sm: '8px',
        md: '16px',
        lg: '24px',
      },
      fontFamily: {
        serif: ['InriaSerif_400Regular'],
        'serif-bold': ['InriaSerif_700Bold'],
      },
    },
  },
  plugins: [],
};
