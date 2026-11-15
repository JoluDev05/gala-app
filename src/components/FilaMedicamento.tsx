import { View } from 'react-native';

import type { Medicamento } from '@/data/consultas';

import { CirculoIcono } from './CirculoIcono';
import { Estado } from './Estado';
import { Texto } from './Texto';

type Props = { medicamento: Medicamento; mostrarEstado?: boolean };

/** Medicamento recetado: nombre, dosis y estado del tratamiento. */
export function FilaMedicamento({ medicamento, mostrarEstado = true }: Props) {
  return (
    <View className="flex-row items-center gap-3">
      <CirculoIcono icono="pastilla" color="amarillo" />
      <View className="flex-1 gap-0.5">
        <Texto variante="cuerpoFuerte">{medicamento.nombre}</Texto>
        <Texto variante="cuerpoChico" color="tinta-suave">
          {medicamento.dosis}
        </Texto>
      </View>
      {mostrarEstado ? (
        <Estado
          tipo={medicamento.estado === 'Terminado' ? 'exito' : 'aviso'}
          texto={medicamento.estado}
        />
      ) : null}
    </View>
  );
}
