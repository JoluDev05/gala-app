import { Pressable, type PressableProps } from 'react-native';

import { Icono, type NombreIcono } from './Icono';

type Props = Omit<PressableProps, 'children'> & {
  icono: NombreIcono;
  etiqueta: string;
};

/** Botón circular de 44 px (atrás, notificaciones, agregar, editar). */
export function BotonIcono({ icono, etiqueta, ...resto }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={etiqueta}
      hitSlop={6}
      className="h-11 w-11 items-center justify-center rounded-full border-[1.25px] border-borde bg-superficie active:opacity-70"
      {...resto}>
      <Icono nombre={icono} />
    </Pressable>
  );
}
