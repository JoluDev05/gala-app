import { useCallback } from 'react';

import { useConsultas } from '@/consultas/proveedor';
import { useCuidados } from '@/cuidados/proveedor';
import { useMascotas } from '@/mascotas/proveedor';
import { useVacunas } from '@/vacunas/proveedor';

export type Carga = {
  /** true hasta que los cuatro dominios terminaron su primera lectura. */
  cargando: boolean;
  /** Primer error de lectura, ya en español; null si todo cargó. */
  error: string | null;
  /** Vuelve a leer los cuatro dominios. */
  recargar: () => Promise<void>;
};

/**
 * Estado de carga de todos los datos del usuario. Las pantallas lo usan para no mostrar
 * un estado vacío ("aún no hay registros") cuando en realidad está cargando o falló la lectura.
 */
export function useCarga(): Carga {
  const mascotas = useMascotas();
  const vacunas = useVacunas();
  const cuidados = useCuidados();
  const consultas = useConsultas();
  const dominios = [mascotas, vacunas, cuidados, consultas];

  const [m, v, c, k] = dominios.map((d) => d.recargar);
  const recargar = useCallback(async () => {
    await Promise.all([m(), v(), c(), k()]);
  }, [m, v, c, k]);

  return {
    cargando: dominios.some((d) => d.cargando),
    error: dominios.find((d) => d.error)?.error ?? null,
    recargar,
  };
}
