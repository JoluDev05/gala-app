import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Boton } from './Boton';
import { CirculoIcono } from './CirculoIcono';
import { Encabezado } from './Encabezado';
import { Pantalla } from './Pantalla';
import { Texto } from './Texto';

/** Pantalla vacía de las pestañas cuando la cuenta todavía no tiene mascotas. */
export function SinMascota({ titulo }: { titulo: string }) {
  const router = useRouter();
  return (
    <Pantalla conBarra>
      <Encabezado titulo={titulo} />
      <View className="flex-1 items-center justify-center gap-4 px-6">
        <CirculoIcono icono="perro" color="acento" />
        <View className="gap-1">
          <Texto variante="titulo" centrado>
            Agrega a tu primera mascota
          </Texto>
          <Texto color="tinta-suave" centrado>
            Registra a tu perro para llevar sus vacunas, cuidados e historial médico.
          </Texto>
        </View>
        <Boton texto="Agregar mascota" onPress={() => router.push('/mascotas/nueva')} />
      </View>
    </Pantalla>
  );
}
