import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Pressable, View } from 'react-native';

import { Icono, type NombreIcono } from './Icono';
import { Texto } from './Texto';

/** Pestañas en el mismo orden que la "Barra de navegación" de Figma. */
const pestanas: Record<string, { texto: string; icono: NombreIcono }> = {
  inicio: { texto: 'Inicio', icono: 'inicio' },
  cuidados: { texto: 'Cuidados', icono: 'diario' },
  vacunas: { texto: 'Vacunas', icono: 'vacuna' },
  tips: { texto: 'Tips', icono: 'tip' },
  mascota: { texto: 'Mascota', icono: 'perro' },
};

/** Alto que ocupa la barra flotante; úsalo como espacio inferior en las pantallas con pestañas. */
export const ESPACIO_BARRA = 120;

export function BarraNavegacion({ state, navigateToTab, insets }: BottomTabBarProps) {
  return (
    <View
      pointerEvents="box-none"
      className="absolute inset-x-0 bottom-0 px-4"
      style={{ paddingBottom: Math.max(insets.bottom, 20) }}>
      <View
        accessibilityRole="tablist"
        className="flex-row items-center justify-between rounded-full border border-borde bg-superficie px-3 py-2">
        {state.routes.map((ruta, i) => {
          const pestana = pestanas[ruta.name];
          if (!pestana) return null;
          const activa = state.index === i;
          return (
            <Pressable
              key={ruta.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: activa }}
              accessibilityLabel={pestana.texto}
              onPress={() => navigateToTab(ruta.key)}
              className="w-[60px] items-center gap-1">
              <View
                className={`h-[30px] w-[52px] items-center justify-center rounded-full ${
                  activa ? 'bg-acento' : ''
                }`}>
                <Icono nombre={pestana.icono} tamano={22} color={activa ? 'tinta' : 'tinta-suave'} />
              </View>
              <Texto variante={activa ? 'notaFuerte' : 'nota'} color={activa ? 'tinta' : 'tinta-suave'}>
                {pestana.texto}
              </Texto>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
