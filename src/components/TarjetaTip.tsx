import { Pressable, View } from 'react-native';

import type { Tip } from '@/data/tips';

import { Icono } from './Icono';
import { Texto } from './Texto';

const portadas = {
  verde: 'bg-verde',
  azul: 'bg-azul',
  amarillo: 'bg-amarillo',
  rosa: 'bg-rosa',
  acento: 'bg-acento',
  marca: 'bg-marca',
};

type Props = { tip: Tip; onPress?: () => void };

/** Tarjeta grande de tip con portada de color, categoría, título y descripción. */
export function TarjetaTip({ tip, onPress }: Props) {
  return (
    <Pressable
      onPress={onPress}
      className="overflow-hidden rounded-lg border border-borde bg-superficie active:opacity-90">
      <View className={`h-28 items-center justify-center ${portadas[tip.color]}`}>
        <Icono nombre={tip.icono} tamano={48} />
      </View>
      <View className="gap-2 p-4">
        <Texto variante="sobretitulo" color="enlace">
          {tip.categoria}
        </Texto>
        <Texto variante="subtitulo">{tip.titulo}</Texto>
        <Texto variante="cuerpoChico" color="tinta-suave">
          {tip.descripcion}
        </Texto>
        <View className="flex-row items-center gap-1">
          <Icono nombre="reloj" tamano={16} color="tinta-suave" />
          <Texto variante="nota" color="tinta-suave">
            {tip.minutos} min de lectura
          </Texto>
        </View>
      </View>
    </Pressable>
  );
}
