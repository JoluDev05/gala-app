import { Pressable, View } from 'react-native';
import { SvgXml } from 'react-native-svg';

import { logos, type NombreLogo } from './logos';
import { Texto } from './Texto';

const proveedores: { logo: NombreLogo; nombre: string }[] = [
  { logo: 'google', nombre: 'Google' },
  { logo: 'apple', nombre: 'Apple' },
  { logo: 'facebook', nombre: 'Facebook' },
];

type Props = { texto: string; onPress?: (proveedor: NombreLogo) => void };

/** Divisor "o continúa con" y los tres botones de acceso social. */
export function BotonesSociales({ texto, onPress }: Props) {
  return (
    <View className="gap-4">
      <View className="flex-row items-center gap-3">
        <View className="h-px flex-1 bg-borde-suave" />
        <Texto variante="nota" color="tinta-suave">
          {texto}
        </Texto>
        <View className="h-px flex-1 bg-borde-suave" />
      </View>
      <View className="flex-row gap-3">
        {proveedores.map((p) => (
          <Pressable
            key={p.logo}
            accessibilityRole="button"
            accessibilityLabel={`Continuar con ${p.nombre}`}
            onPress={() => onPress?.(p.logo)}
            className="h-[52px] flex-1 items-center justify-center rounded-md border-[1.25px] border-borde-suave bg-superficie active:opacity-70">
            <SvgXml xml={logos[p.logo]} width={24} height={24} />
          </Pressable>
        ))}
      </View>
    </View>
  );
}
