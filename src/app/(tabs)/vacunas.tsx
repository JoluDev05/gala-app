import { useRouter } from 'expo-router';
import { View } from 'react-native';

import { ErrorCarga } from '@/components/ErrorCarga';
import { PantallaCarga } from '@/components/PantallaCarga';
import { useCarga } from '@/datos/carga';
import { Encabezado } from '@/components/Encabezado';
import { SelectorMascota } from '@/components/SelectorMascota';
import { Pantalla } from '@/components/Pantalla';
import { ResumenDato } from '@/components/ResumenDato';
import { SinMascota } from '@/components/SinMascota';
import { TarjetaVacuna } from '@/components/TarjetaVacuna';
import { Texto } from '@/components/Texto';
import { TituloSeccion } from '@/components/TituloSeccion';
import { useMascotas } from '@/mascotas/proveedor';
import { resumir } from '@/data/vacunas';
import { useVacunas } from '@/vacunas/proveedor';

/** 12 Cartilla de vacunación */
export default function Vacunas() {
  const { activa } = useMascotas();
  const router = useRouter();
  const { vacunasDe } = useVacunas();
  const carga = useCarga();
  const vacunas = vacunasDe(activa?.id);
  const resumenVacunas = resumir(vacunas);
  const pendientes = vacunas.filter((v) => v.estado !== 'aplicada');
  const historial = vacunas.filter((v) => v.estado === 'aplicada');

  const editar = (id: string) => router.push({ pathname: '/vacunas/nueva', params: { id } });

  if (carga.cargando || (!activa && carga.error)) {
    return <PantallaCarga titulo="Cartilla de vacunación" carga={carga} />;
  }
  if (!activa) return <SinMascota titulo="Cartilla de vacunación" />;

  return (
    <Pantalla conBarra onRecargar={carga.recargar}>
      <Encabezado
        tipo="detalle"
        titulo="Cartilla de vacunación"
        sobretitulo={activa?.nombre}
        onAtras={() => router.navigate('/inicio')}
        accion={{
          icono: 'mas',
          etiqueta: 'Registrar vacuna',
          onPress: () => router.push('/vacunas/nueva'),
        }}
      />

      <SelectorMascota />

      {carga.error ? <ErrorCarga mensaje={carga.error} onReintentar={carga.recargar} /> : null}

      <View className="flex-row gap-2">
        <ResumenDato icono="check" color="verde" valor={String(resumenVacunas.aplicadas)} etiqueta="Aplicadas" />
        <ResumenDato icono="reloj" color="amarillo" valor={String(resumenVacunas.proximas)} etiqueta="Próxima" />
        <ResumenDato icono="alerta" color="rosa" valor={String(resumenVacunas.vencidas)} etiqueta="Vencida" />
      </View>

      {vacunas.length === 0 ? (
        <Texto color="tinta-suave" centrado className="py-8">
          Aún no hay vacunas registradas. Toca + para agregar la primera.
        </Texto>
      ) : null}

      {pendientes.length > 0 ? (
        <>
          <TituloSeccion titulo="Pendientes" />
          <View className="gap-3">
            {pendientes.map((v) => (
              <TarjetaVacuna key={v.id} vacuna={v} onPress={() => editar(v.id)} />
            ))}
          </View>
        </>
      ) : null}

      {historial.length > 0 ? (
        <>
          <TituloSeccion titulo="Historial" />
          <View className="gap-3">
            {historial.map((v) => (
              <TarjetaVacuna key={v.id} vacuna={v} onPress={() => editar(v.id)} />
            ))}
          </View>
        </>
      ) : null}
    </Pantalla>
  );
}
