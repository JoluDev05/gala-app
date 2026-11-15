import { Pressable, View } from 'react-native';

import { Texto } from './Texto';

type Props = { titulo: string; enlace?: string; onPress?: () => void };

export function TituloSeccion({ titulo, enlace, onPress }: Props) {
  return (
    <View className="flex-row items-center gap-2">
      <Texto variante="subtitulo" className="flex-1">
        {titulo}
      </Texto>
      {enlace ? (
        <Pressable accessibilityRole="link" hitSlop={8} onPress={onPress}>
          <Texto variante="etiqueta" color="enlace">
            {enlace}
          </Texto>
        </Pressable>
      ) : null}
    </View>
  );
}
