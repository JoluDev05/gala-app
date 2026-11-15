import { Pressable } from 'react-native';

import { Texto } from './Texto';

type Props = {
  texto: string;
  activa?: boolean;
  onPress?: () => void;
};

/** Filtro seleccionable (tipo de cuidado, categoría de tips, exámenes). */
export function Pildora({ texto, activa = false, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: activa }}
      onPress={onPress}
      className={`h-9 items-center justify-center rounded-full px-4 ${
        activa ? 'bg-marca' : 'border-[1.25px] border-borde-suave bg-superficie'
      }`}>
      <Texto variante="etiqueta" color={activa ? 'sobre-marca' : 'tinta'}>
        {texto}
      </Texto>
    </Pressable>
  );
}
