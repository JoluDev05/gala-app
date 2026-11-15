import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Campo } from '@/components/Campo';
import { Encabezado } from '@/components/Encabezado';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { confirmar } from '@/lib/confirmar';
import { hoyIso, isoATexto, textoAIso } from '@/lib/fechas';
import { useMascotas } from '@/mascotas/proveedor';
import { pedirPermiso } from '@/recordatorios/programar';
import { useVacunas } from '@/vacunas/proveedor';

function RegistrarVacuna() {
  const { activa } = useMascotas();
  const router = useRouter();
  const [datos, setDatos] = useState({ vacuna: '', aplicacion: '', proxima: '', clinica: '', lote: '' });
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));

  const { agregar } = useVacunas();
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    if (!activa) return setError('Primero agrega una mascota.');
    const nombre = datos.vacuna.trim();
    if (!nombre) return setError('Escribe el nombre de la vacuna.');
    const aplicacion = textoAIso(datos.aplicacion);
    if (!aplicacion) return setError('La fecha de aplicación debe ser dd / mm / aaaa y no puede ser futura.');
    let proxima: string | null = null;
    if (datos.proxima.trim()) {
      proxima = textoAIso(datos.proxima, { futura: true });
      if (!proxima) return setError('La próxima dosis debe ser una fecha dd / mm / aaaa.');
      if (proxima <= aplicacion) return setError('La próxima dosis debe ser después de la aplicación.');
    }
    setError('');
    setGuardando(true);
    const r = await agregar({
      mascotaId: activa.id,
      nombre,
      aplicacion,
      proxima,
      clinica: datos.clinica.trim(),
      lote: datos.lote.trim(),
    });
    // Los avisos los programa <Recordatorios/>; aquí solo se pide el permiso.
    if (!r.error && proxima) await pedirPermiso();
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo="Nueva vacuna" sobretitulo={activa?.nombre} />

      <View className="gap-4">
        <Campo
          etiqueta="Vacuna"
          icono="vacuna"
          iconoFinal="chevron-der"
          placeholder="Ej. Rabia, Séxtuple"
          value={datos.vacuna}
          onChangeText={cambiar('vacuna')}
        />
        <Campo
          etiqueta="Fecha de aplicación"
          icono="calendario"
          placeholder="dd / mm / aaaa"
          keyboardType="numbers-and-punctuation"
          value={datos.aplicacion}
          onChangeText={cambiar('aplicacion')}
        />
        <Campo
          etiqueta="Próxima dosis"
          icono="calendario"
          placeholder="dd / mm / aaaa"
          keyboardType="numbers-and-punctuation"
          value={datos.proxima}
          onChangeText={cambiar('proxima')}
        />
        <Campo
          etiqueta="Veterinario o clínica"
          icono="ubicacion"
          placeholder="Ej. Clínica Huellitas"
          value={datos.clinica}
          onChangeText={cambiar('clinica')}
        />
        <Campo
          etiqueta="Lote (opcional)"
          icono="lapiz"
          placeholder="Número en la etiqueta"
          value={datos.lote}
          onChangeText={cambiar('lote')}
        />
        <View className="flex-row items-center gap-3 rounded-md bg-acento px-4 py-3">
          <Icono nombre="campana" tamano={20} />
          <Texto variante="cuerpoChico" className="flex-1">
            Te avisaremos 3 días antes de la próxima dosis.
          </Texto>
        </View>
      </View>

      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton texto={guardando ? 'Guardando…' : 'Guardar vacuna'} disabled={guardando} onPress={guardar} />
    </Pantalla>
  );
}

/** Edita un registro de la cartilla: nombre, fecha y detalle; también marcarlo como aplicado o borrarlo. */
function EditarVacuna({ id }: { id: string }) {
  const router = useRouter();
  const { vacunas, actualizar, eliminar } = useVacunas();
  const vacuna = vacunas.find((v) => v.id === id);
  const [datos, setDatos] = useState({
    nombre: vacuna?.nombre ?? '',
    fecha: vacuna ? isoATexto(vacuna.fechaIso) : '',
    detalle: vacuna?.detalleGuardado ?? '',
  });
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));

  if (!vacuna) {
    return (
      <Pantalla>
        <Encabezado tipo="detalle" titulo="Editar vacuna" />
        <Texto color="tinta-suave">No encontramos esta vacuna.</Texto>
      </Pantalla>
    );
  }
  const programada = vacuna.estadoGuardado === 'proxima';

  const guardar = async (estado: 'aplicada' | 'proxima', fechaForzada?: string) => {
    const nombre = datos.nombre.trim();
    if (!nombre) return setError('Escribe el nombre de la vacuna.');
    // Una dosis aplicada no puede tener fecha futura; una programada sí.
    const fecha = fechaForzada ?? textoAIso(datos.fecha, { futura: estado === 'proxima' });
    if (!fecha) {
      return setError(
        estado === 'aplicada'
          ? 'La fecha debe ser dd / mm / aaaa y no puede ser futura.'
          : 'La fecha debe ser dd / mm / aaaa.',
      );
    }
    setError('');
    setGuardando(true);
    const r = await actualizar(vacuna.id, { nombre, fecha, detalle: datos.detalle.trim(), estado });
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  const borrar = async () => {
    if (!(await confirmar('¿Eliminar esta vacuna?', `Se quitará "${vacuna.nombre}" de la cartilla.`))) return;
    setGuardando(true);
    const r = await eliminar(vacuna.id);
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo="Editar vacuna" />
      <View className="gap-4">
        <Campo
          etiqueta="Vacuna"
          icono="vacuna"
          value={datos.nombre}
          onChangeText={cambiar('nombre')}
        />
        <Campo
          etiqueta={programada ? 'Fecha programada' : 'Fecha de aplicación'}
          icono="calendario"
          placeholder="dd / mm / aaaa"
          keyboardType="numbers-and-punctuation"
          value={datos.fecha}
          onChangeText={cambiar('fecha')}
        />
        <Campo
          etiqueta="Detalle (clínica, lote)"
          icono="lapiz"
          placeholder="Ej. Clínica Huellitas · Lote S-1187"
          value={datos.detalle}
          onChangeText={cambiar('detalle')}
        />
      </View>
      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton
        texto={guardando ? 'Guardando…' : 'Guardar cambios'}
        disabled={guardando}
        onPress={() => guardar(vacuna.estadoGuardado)}
      />
      {programada ? (
        <Boton
          texto="Marcar como aplicada hoy"
          estilo="secundario"
          disabled={guardando}
          onPress={() => guardar('aplicada', hoyIso())}
        />
      ) : null}
      <Boton texto="Eliminar vacuna" estilo="texto" colorTexto="peligro" disabled={guardando} onPress={borrar} />
    </Pantalla>
  );
}

/** 13 Registrar vacuna (con `id` en la ruta: editar ese registro). */
export default function NuevaVacuna() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  return id ? <EditarVacuna id={id} /> : <RegistrarVacuna />;
}
