import { Stack } from 'expo-router';

import { PALETA_INICIAL, paletas } from '@/theme/paletas';

/** Pila dentro de la pestaña "Mascota": lista, perfil e historial conservan la barra inferior. */
export default function LayoutMascota() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: paletas[PALETA_INICIAL].fondo },
      }}
    />
  );
}
