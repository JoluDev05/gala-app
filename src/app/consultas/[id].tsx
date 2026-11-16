import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment } from 'react';
import { Alert, Linking, Pressable, Share, View } from 'react-native';

import { PantallaCarga } from '@/components/PantallaCarga';
import { useCarga } from '@/datos/carga';
import { Boton } from '@/components/Boton';
import { Encabezado } from '@/components/Encabezado';
import { FilaExamen } from '@/components/FilaExamen';
import { FilaMedicamento } from '@/components/FilaMedicamento';
import { Icono, type NombreIcono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Divisor, Tarjeta } from '@/components/Tarjeta';
import { TarjetaRegistro } from '@/components/TarjetaRegistro';
import { Texto } from '@/components/Texto';
import { TituloSeccion } from '@/components/TituloSeccion';
import { type Consulta } from '@/data/consultas';
import { useConsultas } from '@/consultas/proveedor';
import { confirmar } from '@/lib/confirmar';
import { useMascotas } from '@/mascotas/proveedor';

function FilaDato({ icono, texto }: { icono: NombreIcono; texto: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <Icono nombre={icono} tamano={20} color="tinta-suave" />
      <Texto variante="cuerpoChico" className="flex-1">
        {texto}
      </Texto>
    </View>
  );
}

/** Resumen en texto de la consulta, para enviarlo al veterinario. */
function resumenParaCompartir(c: Consulta, mascota?: string) {
  const lineas = [
    `${mascota ?? 'Mi mascota'} · ${c.fechaLarga}`,
    `Motivo: ${c.motivo}`,
    ...(c.veterinario || c.clinica ? [`Atendió: ${[c.veterinario, c.clinica].filter(Boolean).join(', ')}`] : []),
    ...(c.peso !== '—' ? [`Peso: ${c.peso}`] : []),
    ...(c.diagnostico ? [`Diagnóstico: ${c.diagnostico}`] : []),
    ...c.medicamentos.map((m) => `Medicamento: ${m.nombre}, ${m.dosis} (${m.estado})`),
    ...c.examenes.map((e) => `Examen: ${e.nombre}. ${e.resultado}`),
  ];
  return lineas.join('\n');
}

/** 19 Detalle de consulta */
export default function DetalleConsulta() {
  const { activa } = useMascotas();
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { consultas, urlArchivo, eliminarArchivo } = useConsultas();
  const carga = useCarga();
  const consulta = consultas.find((c) => c.id === id);

  const abrirArchivo = async (path: string) => {
    const url = await urlArchivo(path);
    if (url) Linking.openURL(url);
    else Alert.alert('No pudimos abrir el archivo', 'Inténtalo de nuevo en un momento.');
  };

  const quitarArchivo = async (a: { id: string; nombre: string; path: string }) => {
    if (!(await confirmar('¿Quitar este archivo?', `Se borrará "${a.nombre}" de la consulta.`, 'Quitar'))) return;
    const r = await eliminarArchivo(a);
    if (r.error) Alert.alert('No pudimos quitar el archivo', r.error);
  };

  if (carga.cargando || (!consulta && carga.error)) {
    return <PantallaCarga titulo="Consulta" tipo="detalle" conBarra={false} carga={carga} />;
  }
  if (!consulta) {
    return (
      <Pantalla>
        <Encabezado tipo="detalle" titulo="Consulta" />
        <Texto color="tinta-suave">No encontramos esta consulta.</Texto>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Encabezado
        tipo="detalle"
        titulo="Consulta"
        sobretitulo={activa?.nombre}
        accion={{
          icono: 'lapiz',
          etiqueta: 'Editar consulta',
          onPress: () => router.push({ pathname: '/consultas/nueva', params: { id: consulta.id } }),
        }}
      />

      <Tarjeta className="gap-3">
        <Texto variante="sobretitulo" color="enlace">
          {consulta.fechaLarga}
        </Texto>
        <Texto variante="titulo" accessibilityRole="header">
          {consulta.motivo}
        </Texto>
        <Divisor />
        {consulta.veterinario ? <FilaDato icono="estetoscopio" texto={consulta.veterinario} /> : null}
        {consulta.clinica ? <FilaDato icono="ubicacion" texto={consulta.clinica} /> : null}
        {consulta.peso !== '—' ? (
          <FilaDato icono="peso" texto={`Peso en la consulta: ${consulta.peso}`} />
        ) : null}
      </Tarjeta>

      {consulta.diagnostico ? (
        <>
          <TituloSeccion titulo="Diagnóstico" />
          <Tarjeta>
            <Texto variante="cuerpoChico">{consulta.diagnostico}</Texto>
          </Tarjeta>
        </>
      ) : null}

      <TituloSeccion
        titulo="Medicamentos"
        enlace="Agregar"
        onPress={() => router.push({ pathname: '/medicamentos/nuevo', params: { consultaId: consulta.id } })}
      />
      {consulta.medicamentos.length === 0 ? (
        <Texto variante="cuerpoChico" color="tinta-suave">
          Sin medicamentos. Agrega uno para recibir recordatorios.
        </Texto>
      ) : (
        <>
          <Tarjeta className="gap-3">
            {consulta.medicamentos.map((m, i) => (
              <Fragment key={m.id ?? m.nombre}>
                {i > 0 ? <Divisor /> : null}
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Editar ${m.nombre}`}
                  onPress={() => router.push({ pathname: '/medicamentos/nuevo', params: { id: m.id } })}
                  className="active:opacity-70">
                  <FilaMedicamento medicamento={m} />
                </Pressable>
              </Fragment>
            ))}
          </Tarjeta>
        </>
      )}

      {consulta.examenes.length > 0 ? (
        <>
          <TituloSeccion titulo="Exámenes" />
          <Tarjeta className="gap-3">
            {consulta.examenes.map((e, i) => (
              <Fragment key={e.nombre}>
                {i > 0 ? <Divisor /> : null}
                <FilaExamen examen={e} />
              </Fragment>
            ))}
          </Tarjeta>
        </>
      ) : null}

      {consulta.listaArchivos.length > 0 ? (
        <>
          <TituloSeccion titulo="Archivos adjuntos" />
          <Tarjeta className="gap-3">
            {consulta.listaArchivos.map((a, i) => (
              <Fragment key={a.id}>
                {i > 0 ? <Divisor /> : null}
                <View className="flex-row items-center gap-3">
                <Pressable
                  accessibilityRole="link"
                  onPress={() => abrirArchivo(a.path)}
                  className="flex-1 flex-row items-center gap-3 active:opacity-70">
                  <Icono nombre="archivo" tamano={20} color="tinta-suave" />
                  <Texto variante="cuerpoChico" color="enlace" className="flex-1" numberOfLines={1}>
                    {a.nombre}
                  </Texto>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={`Quitar ${a.nombre}`}
                  hitSlop={10}
                  onPress={() => quitarArchivo(a)}>
                  <Icono nombre="cerrar" tamano={18} color="tinta-suave" />
                </Pressable>
                </View>
              </Fragment>
            ))}
          </Tarjeta>
        </>
      ) : null}

      {consulta.proximaCita ? (
        <>
          <TituloSeccion titulo="Próxima cita" />
          <TarjetaRegistro
            icono="calendario"
            color="acento"
            fondo="acento"
            titulo={consulta.proximaCita.titulo}
            detalle={consulta.proximaCita.fecha}
          />
        </>
      ) : null}

      <Boton
        texto="Compartir con mi veterinario"
        estilo="secundario"
        onPress={() => Share.share({ message: resumenParaCompartir(consulta, activa?.nombre) })}
      />
    </Pantalla>
  );
}
