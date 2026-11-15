import { View } from 'react-native';

import { Icono, type NombreIcono } from './Icono';

const fondos = {
  verde: 'bg-verde',
  azul: 'bg-azul',
  amarillo: 'bg-amarillo',
  rosa: 'bg-rosa',
  acento: 'bg-acento',
  marca: 'bg-marca',
};

export type ColorCirculo = keyof typeof fondos;

type Props = {
  icono: NombreIcono;
  /** verde = salud, azul = paseo, amarillo = comida, rosa = tiempo juntos, acento = vacunas */
  color: ColorCirculo;
};

export function CirculoIcono({ icono, color }: Props) {
  return (
    <View
      className={`h-10 w-10 items-center justify-center rounded-full border border-borde ${fondos[color]}`}>
      <Icono nombre={icono} tamano={22} color={color === 'marca' ? 'sobre-marca' : 'tinta'} />
    </View>
  );
}
