import { Text, type TextProps } from 'react-native';

/** Estilos de texto de Figma ("Gala/Display", "Gala/Título", ...). */
const variantes = {
  display: 'font-serif-bold text-[28px] leading-[34px]',
  titulo: 'font-serif-bold text-[22px] leading-[28px]',
  subtitulo: 'font-serif-bold text-[17px] leading-[22px]',
  cuerpo: 'font-serif text-[16px] leading-[22px]',
  cuerpoFuerte: 'font-serif-bold text-[16px] leading-[22px]',
  cuerpoChico: 'font-serif text-[14px] leading-[19px]',
  etiqueta: 'font-serif-bold text-[14px] leading-[19px]',
  nota: 'font-serif text-[12px] leading-[16px]',
  notaFuerte: 'font-serif-bold text-[12px] leading-[16px]',
  sobretitulo: 'font-serif-bold text-[12px] leading-[16px] uppercase tracking-[1px]',
};

const colores = {
  tinta: 'text-tinta',
  'tinta-suave': 'text-tinta-suave',
  enlace: 'text-enlace',
  'sobre-marca': 'text-sobre-marca',
  exito: 'text-exito',
  aviso: 'text-aviso',
  peligro: 'text-peligro',
};

export type VarianteTexto = keyof typeof variantes;
export type ColorTexto = keyof typeof colores;

type Props = TextProps & {
  variante?: VarianteTexto;
  color?: ColorTexto;
  centrado?: boolean;
  className?: string;
};

export function Texto({
  variante = 'cuerpo',
  color = 'tinta',
  centrado,
  className = '',
  ...resto
}: Props) {
  return (
    <Text
      className={`${variantes[variante]} ${colores[color]} ${centrado ? 'text-center' : ''} ${className}`}
      {...resto}
    />
  );
}
