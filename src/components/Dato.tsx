import { View } from 'react-native';

import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = { icono: NombreIcono; valor: string; etiqueta: string };

/** Dato rápido de la mascota (edad, peso, altura). */
export function Dato({ icono, valor, etiqueta }: Props) {
  return (
    <View className="flex-1 items-center gap-1 rounded-md bg-suave px-2 py-3">
      <Icono nombre={icono} tamano={20} color="tinta-suave" />
      <Texto variante="subtitulo" centrado>
        {valor}
      </Texto>
      <Texto variante="nota" color="tinta-suave" centrado>
        {etiqueta}
      </Texto>
    </View>
  );
}
