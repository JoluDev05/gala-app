import { Pressable } from 'react-native';

import { CirculoIcono, type ColorCirculo } from './CirculoIcono';
import type { NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  texto: string;
  icono: NombreIcono;
  color: ColorCirculo;
  seleccionada?: boolean;
  onPress?: () => void;
};

/** Opción seleccionable con ícono (tipo de cuidado, sexo de la mascota). */
export function Opcion({ texto, icono, color, seleccionada = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected: seleccionada }}
      onPress={onPress}
      className={`flex-1 items-center gap-2 rounded-md px-2 py-4 ${
        seleccionada
          ? 'border-[1.5px] border-borde bg-acento'
          : 'border-[1.25px] border-borde-suave bg-superficie'
      }`}>
      <CirculoIcono icono={icono} color={color} />
      <Texto variante="etiqueta" centrado>
        {texto}
      </Texto>
    </Pressable>
  );
}
