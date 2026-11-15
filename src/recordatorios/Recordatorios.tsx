import { useEffect } from 'react';

import { useConsultas } from '@/consultas/proveedor';
import { useMascotas } from '@/mascotas/proveedor';
import { useVacunas } from '@/vacunas/proveedor';

import { reprogramar } from './programar';

/** No dibuja nada: mantiene al día los avisos de medicamentos y vacunas. */
export function Recordatorios() {
  const { consultas } = useConsultas();
  const { vacunas } = useVacunas();
  const { mascotas } = useMascotas();

  useEffect(() => {
    const nombreDe = (id: string) => mascotas.find((m) => m.id === id)?.nombre ?? 'tu mascota';
    reprogramar(consultas, vacunas, nombreDe).catch(() => {});
  }, [consultas, vacunas, mascotas]);

  return null;
}
