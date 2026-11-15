import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Encabezado } from '@/components/Encabezado';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Tarjeta } from '@/components/Tarjeta';
import { Texto } from '@/components/Texto';
import { buscarTip } from '@/data/tips';

const portadas = {
  verde: 'bg-verde',
  azul: 'bg-azul',
  amarillo: 'bg-amarillo',
  rosa: 'bg-rosa',
  acento: 'bg-acento',
  marca: 'bg-marca',
};

/** 17 Detalle de tip */
export default function DetalleTip() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const tip = buscarTip(id);
  const [guardado, setGuardado] = useState(false);

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo="Tip de cuidado" />

      <View
        className={`h-40 items-center justify-center rounded-lg border border-borde ${portadas[tip.color]}`}>
        <Icono nombre={tip.icono} tamano={64} />
      </View>

      <View className="gap-2">
        <Texto variante="sobretitulo" color="enlace">
          {tip.categoria}
        </Texto>
        <Texto variante="display" accessibilityRole="header">
          {tip.titulo}
        </Texto>
        <View className="flex-row items-center gap-1">
          <Icono nombre="reloj" tamano={16} color="tinta-suave" />
          <Texto variante="nota" color="tinta-suave">
            {tip.minutos} min de lectura
          </Texto>
        </View>
      </View>

      <Texto>{tip.introduccion}</Texto>

      <Tarjeta className="gap-3">
        <Texto variante="subtitulo">Qué hacer</Texto>
        {tip.pasos.map((paso) => (
          <View key={paso} className="flex-row gap-3">
            <Icono nombre="check" tamano={20} color="exito" />
            <Texto variante="cuerpoChico" className="flex-1">
              {paso}
            </Texto>
          </View>
        ))}
      </Tarjeta>

      <Boton
        texto={guardado ? 'Guardado en favoritos' : 'Guardar en favoritos'}
        estilo="secundario"
        onPress={() => setGuardado((v) => !v)}
      />
    </Pantalla>
  );
}
