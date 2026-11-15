import { Pressable, View } from 'react-native';

import type { Mascota } from '@/data/mascotas';

import { FotoMascota } from './FotoMascota';
import { Icono } from './Icono';
import { Texto } from './Texto';

type Props = { mascota: Mascota; onPress?: () => void };

export function MascotaEnLista({ mascota, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 rounded-lg border border-borde bg-superficie py-3 pl-3 pr-4 active:opacity-80">
      <FotoMascota mascota={mascota} tamano={56} />
      <View className="flex-1 gap-1">
        <Texto variante="subtitulo">{mascota.nombre}</Texto>
        <Texto variante="cuerpoChico" color="tinta-suave">
          {mascota.raza} · {mascota.sexo} · {mascota.edad}
        </Texto>
      </View>
      <Icono nombre="chevron-der" tamano={20} color="tinta-suave" />
    </Pressable>
  );
}
