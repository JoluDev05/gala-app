import { ActivityIndicator, View } from 'react-native';

import type { Carga } from '@/datos/carga';
import { useTema } from '@/theme/tema';

import { Encabezado } from './Encabezado';
import { ErrorCarga } from './ErrorCarga';
import { Pantalla } from './Pantalla';
import { Texto } from './Texto';

type Props = {
  titulo: string;
  carga: Carga;
  tipo?: 'principal' | 'detalle';
  /** Deja espacio para la barra de pestañas. */
  conBarra?: boolean;
};

/** Pantalla completa mientras los datos cargan, o con el error si no se pudieron leer. */
export function PantallaCarga({ titulo, carga, tipo = 'principal', conBarra = true }: Props) {
  const { colores } = useTema();
  return (
    <Pantalla conBarra={conBarra} onRecargar={carga.cargando ? undefined : carga.recargar}>
      <Encabezado tipo={tipo} titulo={titulo} />
      {carga.cargando ? (
        <View accessibilityRole="progressbar" className="flex-1 items-center justify-center gap-3">
          <ActivityIndicator color={colores.marca} size="large" />
          <Texto color="tinta-suave">Cargando…</Texto>
        </View>
      ) : (
        <ErrorCarga mensaje={carga.error ?? 'No pudimos cargar tus datos.'} onReintentar={carga.recargar} />
      )}
    </Pantalla>
  );
}
