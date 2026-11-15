import { ScrollView } from 'react-native';

import { useMascotas } from '@/mascotas/proveedor';

import { Pildora } from './Pildora';

/** Fila de nombres para cambiar de mascota. Solo aparece si hay más de una. */
export function SelectorMascota() {
  const { mascotas, activa, elegir } = useMascotas();
  if (mascotas.length < 2) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      accessibilityRole="tablist"
      // Compensa el margen lateral de la pantalla para que el desplazamiento llegue al borde.
      className="-mx-4 grow-0"
      contentContainerClassName="gap-2 px-4">
      {mascotas.map((m) => (
        <Pildora key={m.id} texto={m.nombre} activa={m.id === activa?.id} onPress={() => elegir(m.id)} />
      ))}
    </ScrollView>
  );
}
