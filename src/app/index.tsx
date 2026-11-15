import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Image, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Boton } from '@/components/Boton';
import { Texto } from '@/components/Texto';

/** 01 Bienvenida */
export default function Bienvenida() {
  const router = useRouter();

  return (
    <View className="flex-1 bg-tinta">
      <StatusBar style="light" />
      <Image
        source={require('@/assets/images/bienvenida.jpg')}
        accessibilityIgnoresInvertColors
        resizeMode="cover"
        style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]}
      />
      <LinearGradient
        colors={['rgba(30,28,25,0)', 'rgba(30,28,25,0.15)', 'rgba(30,28,25,0.92)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView className="flex-1 justify-end">
        <View className="gap-6 px-6 pb-6">
          <View className="gap-2">
            <Texto color="sobre-marca" className="font-serif-bold text-[44px] leading-[50px]">
              Gala
            </Texto>
            <Texto color="sobre-marca">
              El cuidado de tu perro, en un solo lugar: vacunas, paseos, comidas y tips.
            </Texto>
          </View>
          <View className="gap-2">
            <Boton
              texto="Crear cuenta"
              estilo="secundario"
              onPress={() => router.push('/crear-cuenta')}
            />
            <Boton
              texto="Ya tengo cuenta"
              estilo="texto"
              colorTexto="sobre-marca"
              onPress={() => router.push('/iniciar-sesion')}
            />
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}
