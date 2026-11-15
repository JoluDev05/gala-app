import { Text } from 'react-native';

import { Texto } from './Texto';

type Props = { texto: string; enlace: string; onPress?: () => void };

/** Línea centrada tipo "¿No tienes cuenta? Regístrate". */
export function TextoConEnlace({ texto, enlace, onPress }: Props) {
  return (
    <Texto variante="cuerpoChico" color="tinta-suave" centrado>
      {texto}{' '}
      <Text accessibilityRole="link" onPress={onPress} className="font-serif-bold text-enlace">
        {enlace}
      </Text>
    </Texto>
  );
}
