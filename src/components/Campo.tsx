import { useState } from 'react';
import { Pressable, TextInput, View, type TextInputProps } from 'react-native';

import { useTema } from '@/theme/tema';

import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

type Props = TextInputProps & {
  etiqueta: string;
  icono?: NombreIcono;
  iconoFinal?: NombreIcono;
  /** Campo de contraseña: oculta el texto y muestra el ojo para verlo. */
  secreto?: boolean;
  className?: string;
};

export function Campo({ etiqueta, icono, iconoFinal, secreto = false, className = '', ...resto }: Props) {
  const { colores } = useTema();
  const [enfocado, setEnfocado] = useState(false);
  const [oculto, setOculto] = useState(secreto);

  return (
    <View className={`gap-2 ${className}`}>
      <Texto variante="etiqueta">{etiqueta}</Texto>
      <View
        className={`h-[52px] flex-row items-center gap-3 rounded-md bg-superficie px-4 ${
          enfocado ? 'border-[1.5px] border-borde' : 'border-[1.25px] border-borde-suave'
        }`}>
        {icono ? <Icono nombre={icono} tamano={20} color="tinta-suave" /> : null}
        <TextInput
          accessibilityLabel={etiqueta}
          className="h-full flex-1 font-serif text-[16px] text-tinta"
          placeholderTextColor={colores['tinta-suave']}
          secureTextEntry={oculto}
          onFocus={() => setEnfocado(true)}
          onBlur={() => setEnfocado(false)}
          {...resto}
        />
        {secreto ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={oculto ? 'Mostrar contraseña' : 'Ocultar contraseña'}
            hitSlop={10}
            onPress={() => setOculto((v) => !v)}>
            <Icono nombre={oculto ? 'ojo' : 'ojo-cerrado'} tamano={20} color="tinta-suave" />
          </Pressable>
        ) : iconoFinal ? (
          <Icono nombre={iconoFinal} tamano={20} color="tinta-suave" />
        ) : null}
      </View>
    </View>
  );
}
