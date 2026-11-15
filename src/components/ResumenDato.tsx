import { View } from 'react-native';

import { CirculoIcono, type ColorCirculo } from './CirculoIcono';
import type { NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = { icono: NombreIcono; color: ColorCirculo; valor: string; etiqueta: string };

/** Cuadro de resumen (vacunas aplicadas, kilómetros de hoy...). */
export function ResumenDato({ icono, color, valor, etiqueta }: Props) {
  return (
    <View className="flex-1 gap-2 rounded-md border border-borde bg-superficie p-3">
      <CirculoIcono icono={icono} color={color} />
      <Texto variante="subtitulo">{valor}</Texto>
      <Texto variante="nota" color="tinta-suave">
        {etiqueta}
      </Texto>
    </View>
  );
}
