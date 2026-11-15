import { View } from 'react-native';

import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

/** Etiqueta neutra con ícono (medicamentos, exámenes, archivos adjuntos). */
export function Etiqueta({ icono, texto }: { icono: NombreIcono; texto: string }) {
  return (
    <View className="flex-row items-center gap-1 rounded-full bg-suave py-1 pl-2 pr-3">
      <Icono nombre={icono} tamano={16} color="tinta-suave" />
      <Texto variante="notaFuerte" color="tinta-suave">
        {texto}
      </Texto>
    </View>
  );
}
