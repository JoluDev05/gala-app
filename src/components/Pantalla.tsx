import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, RefreshControl, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useTema } from '@/theme/tema';

import { ESPACIO_BARRA } from './BarraNavegacion';

type Props = {
  children: ReactNode;
  /** Deja espacio abajo para la barra de navegación flotante. */
  conBarra?: boolean;
  /** Clases del contenedor del contenido: separación entre bloques y margen lateral. */
  className?: string;
  /** Si se pasa, la pantalla permite deslizar hacia abajo para volver a leer los datos. */
  onRecargar?: () => Promise<void>;
};

/** Base de todas las pantallas: fondo crema, área segura y contenido desplazable. */
export function Pantalla({ children, conBarra = false, className = 'gap-5 px-4', onRecargar }: Props) {
  const { colores } = useTema();
  const [recargando, setRecargando] = useState(false);

  const recargar = async () => {
    if (!onRecargar) return;
    setRecargando(true);
    await onRecargar();
    setRecargando(false);
  };

  return (
    <SafeAreaView edges={conBarra ? ['top'] : ['top', 'bottom']} className="flex-1 bg-fondo">
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        className="flex-1">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={
            onRecargar ? (
              <RefreshControl
                refreshing={recargando}
                onRefresh={recargar}
                tintColor={colores.marca}
                colors={[colores.marca]}
              />
            ) : undefined
          }
          contentContainerStyle={{ flexGrow: 1, paddingBottom: conBarra ? ESPACIO_BARRA : 32 }}
          contentContainerClassName={`pt-2 ${className}`}>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
