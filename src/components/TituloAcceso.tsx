import { View } from 'react-native';

import { Texto } from './Texto';

/** Título grande con descripción de las pantallas de acceso. */
export function TituloAcceso({ titulo, descripcion }: { titulo: string; descripcion?: string }) {
  return (
    <View className="gap-2">
      <Texto variante="display" accessibilityRole="header">
        {titulo}
      </Texto>
      {descripcion ? <Texto color="tinta-suave">{descripcion}</Texto> : null}
    </View>
  );
}
