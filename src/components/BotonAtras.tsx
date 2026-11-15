import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { BotonIcono } from './BotonIcono';

/** Botón de regreso suelto, alineado a la izquierda (pantallas de acceso). */
export function BotonAtras() {
  const router = useRouter();
  return (
    <View className="flex-row">
      <BotonIcono
        icono="chevron-izq"
        etiqueta="Regresar"
        onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}
      />
    </View>
  );
}
