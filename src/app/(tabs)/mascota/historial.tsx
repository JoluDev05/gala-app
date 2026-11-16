import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { ErrorCarga } from '@/components/ErrorCarga';
import { PantallaCarga } from '@/components/PantallaCarga';
import { useCarga } from '@/datos/carga';
import { CirculoIcono } from '@/components/CirculoIcono';
import { Encabezado } from '@/components/Encabezado';
import { Icono } from '@/components/Icono';
import { SelectorMascota } from '@/components/SelectorMascota';
import { Pantalla } from '@/components/Pantalla';
import { Pildora } from '@/components/Pildora';
import { TarjetaConsulta } from '@/components/TarjetaConsulta';
import { Texto } from '@/components/Texto';
import { tratamientoEnCurso, type Consulta } from '@/data/consultas';
import { useConsultas } from '@/consultas/proveedor';
import { useMascotas } from '@/mascotas/proveedor';

const filtros = {
  Todo: () => true,
  Medicamentos: (c: Consulta) => c.medicamentos.length > 0,
  Exámenes: (c: Consulta) => c.examenes.length > 0,
};
type Filtro = keyof typeof filtros;

/** 18 Historial médico */
export default function HistorialMedico() {
  const { activa } = useMascotas();
  const { consultasDe } = useConsultas();
  const carga = useCarga();
  const consultas = consultasDe(activa?.id);
  const tratamiento = tratamientoEnCurso(consultas);
  const router = useRouter();
  const [filtro, setFiltro] = useState<Filtro>('Todo');
  const abrir = (id: string) => router.push({ pathname: '/consultas/[id]', params: { id } });

  const visibles = consultas.filter(filtros[filtro]);
  const anios = [...new Set(visibles.map((c) => c.anio))];

  if (carga.cargando || (!activa && carga.error)) {
    return <PantallaCarga titulo="Historial médico" carga={carga} tipo="detalle" />;
  }

  return (
    <Pantalla conBarra onRecargar={carga.recargar}>
      <Encabezado
        tipo="detalle"
        titulo="Historial médico"
        sobretitulo={activa?.nombre}
        accion={{
          icono: 'mas',
          etiqueta: 'Registrar consulta',
          onPress: () => router.push('/consultas/nueva'),
        }}
      />

      <SelectorMascota />

      {carga.error ? <ErrorCarga mensaje={carga.error} onReintentar={carga.recargar} /> : null}

      {tratamiento ? (
      <Pressable
        onPress={() => abrir(tratamiento.consultaId)}
        className="flex-row items-center gap-3 rounded-lg border border-borde bg-aviso-fondo p-4 active:opacity-80">
        <CirculoIcono icono="pastilla" color="amarillo" />
        <View className="flex-1 gap-0.5">
          <Texto variante="cuerpoFuerte">Tratamiento en curso</Texto>
          <Texto variante="cuerpoChico" color="tinta-suave">
            {tratamiento.resumen}
          </Texto>
        </View>
        <Icono nombre="chevron-der" tamano={20} color="tinta-suave" />
      </Pressable>
      ) : null}

      <View className="flex-row flex-wrap gap-2">
        {(Object.keys(filtros) as Filtro[]).map((f) => (
          <Pildora key={f} texto={f} activa={filtro === f} onPress={() => setFiltro(f)} />
        ))}
      </View>

      {consultas.length === 0 ? (
        <Texto color="tinta-suave" centrado className="py-8">
          Aún no hay consultas registradas. Toca + para agregar la primera.
        </Texto>
      ) : visibles.length === 0 ? (
        <Texto color="tinta-suave" centrado>
          No hay consultas con este filtro.
        </Texto>
      ) : null}

      {anios.map((anio) => (
        <View key={anio} className="gap-5">
          <Texto variante="sobretitulo" color="tinta-suave">
            {anio}
          </Texto>
          <View className="gap-3">
            {visibles
              .filter((c) => c.anio === anio)
              .map((c) => (
                <TarjetaConsulta key={c.id} consulta={c} onPress={() => abrir(c.id)} />
              ))}
          </View>
        </View>
      ))}
    </Pantalla>
  );
}
