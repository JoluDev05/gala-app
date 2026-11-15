import { Pressable, type PressableProps } from 'react-native';

import { Texto, type ColorTexto } from './Texto';

const estilos = {
  primario: { caja: 'bg-marca', texto: 'sobre-marca' },
  secundario: { caja: 'bg-superficie border-[1.5px] border-borde', texto: 'tinta' },
  texto: { caja: '', texto: 'enlace' },
} satisfies Record<string, { caja: string; texto: ColorTexto }>;

type Props = Omit<PressableProps, 'children'> & {
  texto: string;
  estilo?: keyof typeof estilos;
  colorTexto?: ColorTexto;
  className?: string;
};

export function Boton({ texto, estilo = 'primario', colorTexto, className = '', ...resto }: Props) {
  const e = estilos[estilo];
  return (
    <Pressable
      accessibilityRole="button"
      className={`h-[52px] flex-row items-center justify-center rounded-full px-6 active:opacity-80 ${e.caja} ${className}`}
      {...resto}>
      <Texto variante="cuerpoFuerte" color={colorTexto ?? e.texto}>
        {texto}
      </Texto>
    </Pressable>
  );
}
