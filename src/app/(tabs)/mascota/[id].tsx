import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Image, View } from 'react-native';

import { PantallaCarga } from '@/components/PantallaCarga';
import { useCarga } from '@/datos/carga';
import { Dato } from '@/components/Dato';
import { Encabezado } from '@/components/Encabezado';
import { Estado } from '@/components/Estado';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Divisor, Tarjeta } from '@/components/Tarjeta';
import { TarjetaRegistro } from '@/components/TarjetaRegistro';
import { Texto } from '@/components/Texto';
import { TituloSeccion } from '@/components/TituloSeccion';
import { fechaCorta } from '@/lib/fechas';
import { useConsultas } from '@/consultas/proveedor';
import { useCuidados } from '@/cuidados/proveedor';
import { useMascotas } from '@/mascotas/proveedor';
import { resumir } from '@/data/vacunas';
import { useVacunas } from '@/vacunas/proveedor';

const portadas = {
  verde: 'bg-verde',
  azul: 'bg-azul',
  amarillo: 'bg-amarillo',
  rosa: 'bg-rosa',
  acento: 'bg-acento',
  marca: 'bg-marca',
};

/** 11 Perfil de mascota */
export default function PerfilMascota() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { mascotas, elegir } = useMascotas();
  const { vacunasDe } = useVacunas();
  const { consultasDe } = useConsultas();
  const { cuidadosDe } = useCuidados();
  const carga = useCarga();
  const mascota = mascotas.find((m) => m.id === id);
  // Cartilla, cuidados e historial muestran a la mascota activa: se elige antes de abrirlos.
  const irA = (ruta: '/vacunas' | '/cuidados' | '/mascota/historial') => {
    if (mascota) elegir(mascota.id);
    if (ruta === '/mascota/historial') router.push(ruta);
    else router.navigate(ruta);
  };
  const resumenVacunas = resumir(vacunasDe(id));
  const ultimaConsulta = consultasDe(id)[0];
  const nCuidados = cuidadosDe(id).length;

  if (carga.cargando || (!mascota && carga.error)) {
    return <PantallaCarga titulo="Perfil" tipo="detalle" carga={carga} />;
  }
  if (!mascota) {
    return (
      <Pantalla conBarra>
        <Encabezado tipo="detalle" titulo="Perfil" />
        <Texto color="tinta-suave">No encontramos esta mascota.</Texto>
      </Pantalla>
    );
  }

  const datos = [
    ['Nacimiento', mascota.nacimiento],
    ['Color', mascota.pelaje],
    ['Microchip', mascota.microchip],
    ['Veterinario', mascota.veterinario],
  ];

  return (
    <Pantalla conBarra>
      <Encabezado
        tipo="detalle"
        titulo="Perfil"
        accion={{
          icono: 'lapiz',
          etiqueta: 'Editar mascota',
          onPress: () => router.push({ pathname: '/mascotas/nueva', params: { id: mascota.id } }),
        }}
      />

      <View
        className={`h-[200px] items-center justify-center overflow-hidden rounded-lg border border-borde ${portadas[mascota.color]}`}>
        {mascota.foto ? (
          <Image
            source={mascota.foto}
            accessibilityLabel={`Foto de ${mascota.nombre}`}
            resizeMode="cover"
            className="h-full w-full"
          />
        ) : (
          <Icono nombre="perro" tamano={64} />
        )}
      </View>

      <View className="gap-1">
        <View className="flex-row items-center gap-2">
          <Texto variante="display" className="flex-1" accessibilityRole="header">
            {mascota.nombre}
          </Texto>
          {resumenVacunas.vencidas > 0 ? (
            <Estado tipo="peligro" texto="Vacuna vencida" />
          ) : resumenVacunas.aplicadas > 0 ? (
            <Estado tipo="exito" texto="Vacunas al día" />
          ) : null}
        </View>
        <Texto color="tinta-suave">
          {mascota.raza} · {mascota.sexo}
          {mascota.esterilizada ? ' · Esterilizada' : ''}
        </Texto>
      </View>

      <View className="flex-row gap-2">
        <Dato icono="pastel" valor={mascota.edad} etiqueta="Edad" />
        <Dato icono="peso" valor={mascota.peso} etiqueta="Peso" />
        <Dato icono="regla" valor={mascota.altura} etiqueta="Altura" />
      </View>

      <Tarjeta className="gap-3">
        {datos.map(([etiqueta, valor], i) => (
          <Fragment key={etiqueta}>
            {i > 0 ? <Divisor /> : null}
            <View className="flex-row items-center gap-2">
              <Texto variante="cuerpoChico" color="tinta-suave" className="flex-1">
                {etiqueta}
              </Texto>
              <Texto variante="etiqueta">{valor}</Texto>
            </View>
          </Fragment>
        ))}
      </Tarjeta>

      {mascota ? (
        <>
          <TituloSeccion titulo="Su salud" />
          <View className="gap-3">
            <TarjetaRegistro
              icono="vacuna"
              color="acento"
              titulo="Cartilla de vacunación"
              detalle={`${resumenVacunas.aplicadas} aplicadas · ${resumenVacunas.proximas} próxima${resumenVacunas.proximas === 1 ? '' : 's'}`}
              onPress={() => irA('/vacunas')}
            />
            <TarjetaRegistro
              icono="estetoscopio"
              color="verde"
              titulo="Historial médico"
              detalle={ultimaConsulta ? `Última consulta: ${fechaCorta(ultimaConsulta.fechaIso)}` : 'Aún sin consultas'}
              onPress={() => irA('/mascota/historial')}
            />
            <TarjetaRegistro
              icono="huella"
              color="azul"
              titulo="Registro de cuidados"
              detalle={`${nCuidados} registros en los últimos 14 días`}
              onPress={() => irA('/cuidados')}
            />
          </View>
        </>
      ) : null}
    </Pantalla>
  );
}
