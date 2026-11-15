import { vars } from 'nativewind';
import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';

import { PALETA_INICIAL, paletas, type Colores, type NombrePaleta } from './paletas';

type Tema = {
  paleta: NombrePaleta;
  colores: Colores;
  cambiarPaleta: (paleta: NombrePaleta) => void;
};

const ContextoTema = createContext<Tema>({
  paleta: PALETA_INICIAL,
  colores: paletas[PALETA_INICIAL],
  cambiarPaleta: () => {},
});

/** "#B4532F" -> "180 83 47", el formato que usan los colores de Tailwind. */
function aCanales(hex: string) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

function variablesDe(colores: Colores) {
  const salida: Record<string, string> = {};
  for (const [nombre, hex] of Object.entries(colores)) {
    salida[`--color-${nombre}`] = aCanales(hex);
  }
  return vars(salida);
}

export function ProveedorTema({ children }: { children: ReactNode }) {
  const [paleta, cambiarPaleta] = useState<NombrePaleta>(PALETA_INICIAL);
  const tema = useMemo(
    () => ({ paleta, colores: paletas[paleta], cambiarPaleta }),
    [paleta],
  );
  const estilo = useMemo(() => variablesDe(paletas[paleta]), [paleta]);

  return (
    <ContextoTema.Provider value={tema}>
      <View style={[{ flex: 1 }, estilo]}>{children}</View>
    </ContextoTema.Provider>
  );
}

/** Colores en hex de la paleta activa, para props que no aceptan clases (íconos, gradientes). */
export function useTema() {
  return useContext(ContextoTema);
}
