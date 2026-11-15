import { View } from 'react-native';

import { Texto, type ColorTexto } from './Texto';

const tipos = {
  exito: { caja: 'bg-exito-fondo', texto: 'exito' },
  aviso: { caja: 'bg-aviso-fondo', texto: 'aviso' },
  peligro: { caja: 'bg-peligro-fondo', texto: 'peligro' },
} satisfies Record<string, { caja: string; texto: ColorTexto }>;

export type TipoEstado = keyof typeof tipos;

/** Etiqueta de estado (vacuna aplicada, próxima o vencida; tratamiento en curso). */
export function Estado({ tipo, texto }: { tipo: TipoEstado; texto: string }) {
  const t = tipos[tipo];
  return (
    <View className={`rounded-full px-3 py-1 ${t.caja}`}>
      <Texto variante="notaFuerte" color={t.texto}>
        {texto}
      </Texto>
    </View>
  );
}
