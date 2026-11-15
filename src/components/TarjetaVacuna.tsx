import { Pressable, View } from 'react-native';

import type { EstadoVacuna, Vacuna } from '@/data/vacunas';

import { CirculoIcono, type ColorCirculo } from './CirculoIcono';
import { Estado, type TipoEstado } from './Estado';
import type { NombreIcono } from './Icono';
import { Texto } from './Texto';

const estados: Record<
  EstadoVacuna,
  { color: ColorCirculo; icono: NombreIcono; tipo: TipoEstado; texto: string }
> = {
  aplicada: { color: 'verde', icono: 'check', tipo: 'exito', texto: 'Aplicada' },
  proxima: { color: 'amarillo', icono: 'reloj', tipo: 'aviso', texto: 'Próxima' },
  vencida: { color: 'rosa', icono: 'alerta', tipo: 'peligro', texto: 'Vencida' },
};

/** Registro de la cartilla de vacunación. El estado cambia color, ícono y etiqueta. */
export function TarjetaVacuna({ vacuna, onPress }: { vacuna: Vacuna; onPress?: () => void }) {
  const e = estados[vacuna.estado];
  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      className="flex-row items-center gap-3 rounded-lg border border-borde bg-superficie p-4 active:opacity-80">
      <CirculoIcono icono={e.icono} color={e.color} />
      <View className="flex-1 gap-1">
        <Texto variante="cuerpoFuerte">{vacuna.nombre}</Texto>
        <Texto variante="cuerpoChico" color="tinta-suave">
          {vacuna.fecha}
        </Texto>
        <Texto variante="nota" color="tinta-suave">
          {vacuna.detalle}
        </Texto>
      </View>
      <Estado tipo={e.tipo} texto={e.texto} />
    </Pressable>
  );
}
