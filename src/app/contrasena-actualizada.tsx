import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';

/** 07 Contraseña actualizada */
export default function ContrasenaActualizada() {
  const router = useRouter();

  return (
    <Pantalla className="justify-center gap-6 px-6">
      <View className="h-[104px] w-[104px] items-center justify-center self-center rounded-full border-[1.5px] border-borde bg-verde">
        <Icono nombre="check" tamano={48} />
      </View>
      <View className="gap-2">
        <Texto variante="titulo" centrado accessibilityRole="header">
          ¡Contraseña actualizada!
        </Texto>
        <Texto color="tinta-suave" centrado>
          Ya puedes iniciar sesión con tu nueva contraseña.
        </Texto>
      </View>
      <Boton texto="Volver a iniciar sesión" onPress={() => router.replace('/iniciar-sesion')} />
    </Pantalla>
  );
}
