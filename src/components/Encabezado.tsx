import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { BotonIcono } from './BotonIcono';
import type { NombreIcono } from './Icono';
import { Texto } from './Texto';

type Accion = { icono: NombreIcono; etiqueta: string; onPress?: () => void };

type Props = {
  /** "principal" para las secciones raíz; "detalle" agrega el botón de regreso. */
  tipo?: 'principal' | 'detalle';
  titulo: string;
  sobretitulo?: string;
  accion?: Accion;
  /** Qué hacer al tocar "atrás". Por defecto regresa a la pantalla anterior. */
  onAtras?: () => void;
};

export function Encabezado({ tipo = 'principal', titulo, sobretitulo, accion, onAtras }: Props) {
  const router = useRouter();

  if (tipo === 'principal') {
    return (
      <View className="flex-row items-center gap-3">
        <View className="flex-1 gap-1">
          {sobretitulo ? (
            <Texto variante="cuerpoChico" color="tinta-suave">
              {sobretitulo}
            </Texto>
          ) : null}
          <Texto variante="titulo" accessibilityRole="header">
            {titulo}
          </Texto>
        </View>
        {accion ? <BotonIcono {...accion} /> : null}
      </View>
    );
  }

  const atras = onAtras ?? (() => (router.canGoBack() ? router.back() : router.replace('/inicio')));

  return (
    <View className="flex-row items-center gap-3">
      <BotonIcono icono="chevron-izq" etiqueta="Regresar" onPress={atras} />
      <View className="flex-1 items-center">
        {sobretitulo ? (
          <Texto variante="nota" color="tinta-suave" centrado>
            {sobretitulo}
          </Texto>
        ) : null}
        <Texto variante="subtitulo" centrado accessibilityRole="header">
          {titulo}
        </Texto>
      </View>
      {/* El hueco mantiene el título centrado cuando no hay acción. */}
      {accion ? <BotonIcono {...accion} /> : <View className="h-11 w-11" />}
    </View>
  );
}
