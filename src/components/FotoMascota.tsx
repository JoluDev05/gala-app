import { Image, View } from 'react-native';

import type { Mascota } from '@/data/mascotas';

const fondos = {
  verde: 'bg-verde',
  azul: 'bg-azul',
  amarillo: 'bg-amarillo',
  rosa: 'bg-rosa',
  acento: 'bg-acento',
  marca: 'bg-marca',
};

/** Foto circular de la mascota; si no tiene foto, un círculo de su color. */
export function FotoMascota({ mascota, tamano }: { mascota: Mascota; tamano: number }) {
  const estilo = { width: tamano, height: tamano };
  return (
    <View
      style={estilo}
      className={`overflow-hidden rounded-full border border-borde ${fondos[mascota.color]}`}>
      {mascota.foto ? (
        <Image
          source={mascota.foto}
          accessibilityLabel={`Foto de ${mascota.nombre}`}
          style={estilo}
          resizeMode="cover"
        />
      ) : null}
    </View>
  );
}
