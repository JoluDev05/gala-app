import { useState } from 'react';
import { View } from 'react-native';

import { Boton } from './Boton';
import { CirculoIcono } from './CirculoIcono';
import { Texto } from './Texto';

type Props = { mensaje: string; onReintentar: () => Promise<void> };

/** Aviso de que no se pudieron leer los datos, con botón para volver a intentar. */
export function ErrorCarga({ mensaje, onReintentar }: Props) {
  const [reintentando, setReintentando] = useState(false);

  const reintentar = async () => {
    setReintentando(true);
    await onReintentar();
    setReintentando(false);
  };

  return (
    <View
      accessibilityRole="alert"
      className="gap-3 rounded-lg border border-borde bg-peligro-fondo p-4">
      <View className="flex-row items-center gap-3">
        <CirculoIcono icono="alerta" color="rosa" />
        <View className="flex-1 gap-0.5">
          <Texto variante="cuerpoFuerte">{mensaje}</Texto>
          <Texto variante="cuerpoChico" color="tinta-suave">
            Revisa tu conexión e inténtalo de nuevo.
          </Texto>
        </View>
      </View>
      <Boton
        texto={reintentando ? 'Reintentando…' : 'Reintentar'}
        estilo="secundario"
        disabled={reintentando}
        onPress={reintentar}
      />
    </View>
  );
}
