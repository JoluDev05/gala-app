import { View } from 'react-native';

import type { Examen } from '@/data/consultas';

import { CirculoIcono } from './CirculoIcono';
import { Etiqueta } from './Etiqueta';
import { Texto } from './Texto';

/** Examen realizado con su resultado y archivo adjunto. */
export function FilaExamen({ examen }: { examen: Examen }) {
  return (
    <View className="flex-row items-center gap-3">
      <CirculoIcono icono="gota" color="rosa" />
      <View className="flex-1 gap-0.5">
        <Texto variante="cuerpoFuerte">{examen.nombre}</Texto>
        <Texto variante="cuerpoChico" color="tinta-suave">
          {examen.resultado}
        </Texto>
      </View>
      {examen.adjunto ? <Etiqueta icono="archivo" texto="PDF" /> : null}
    </View>
  );
}
