import { Pressable, View } from 'react-native';

import { CirculoIcono, type ColorCirculo } from './CirculoIcono';
import type { NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = {
  icono: NombreIcono;
  color: ColorCirculo;
  titulo: string;
  detalle: string;
  valor?: string;
  subvalor?: string;
  /** "acento" resalta la tarjeta (próxima vacuna, próxima cita). */
  fondo?: 'superficie' | 'acento';
  onPress?: () => void;
};

/** Fila de registro: círculo de ícono, título, detalle y valores a la derecha. */
export function TarjetaRegistro({
  icono,
  color,
  titulo,
  detalle,
  valor,
  subvalor,
  fondo = 'superficie',
  onPress,
}: Props) {
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className={`flex-row items-center gap-3 rounded-lg border border-borde px-4 py-3 active:opacity-80 ${
        fondo === 'acento' ? 'bg-acento' : 'bg-superficie'
      }`}>
      <CirculoIcono icono={icono} color={color} />
      <View className="flex-1 gap-1">
        <Texto variante="cuerpoFuerte">{titulo}</Texto>
        <Texto variante="cuerpoChico" color="tinta-suave">
          {detalle}
        </Texto>
      </View>
      {valor ? (
        <View className="items-end gap-1">
          <Texto variante="etiqueta">{valor}</Texto>
          {subvalor ? (
            <Texto variante="nota" color="tinta-suave">
              {subvalor}
            </Texto>
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
