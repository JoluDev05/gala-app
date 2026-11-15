import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Switch, View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Campo } from '@/components/Campo';
import { CirculoIcono } from '@/components/CirculoIcono';
import { Encabezado } from '@/components/Encabezado';
import { Pantalla } from '@/components/Pantalla';
import { Pildora } from '@/components/Pildora';
import { Texto } from '@/components/Texto';
import { useConsultas } from '@/consultas/proveedor';
import { confirmar } from '@/lib/confirmar';
import { textoAHora } from '@/lib/fechas';
import { useMascotas } from '@/mascotas/proveedor';
import { pedirPermiso } from '@/recordatorios/programar';
import { useTema } from '@/theme/tema';

const FRECUENCIAS = [6, 8, 12, 24];

/** Nuevo medicamento con recordatorio (con `id` en la ruta: editar ese medicamento). */
export default function NuevoMedicamento() {
  const router = useRouter();
  const { colores } = useTema();
  const { consultaId, id } = useLocalSearchParams<{ consultaId?: string; id?: string }>();
  const { activa } = useMascotas();
  const { consultas, agregarMedicamento, actualizarMedicamento, terminarMedicamento, eliminarMedicamento } =
    useConsultas();
  const editando = id ? consultas.flatMap((c) => c.medicamentos).find((m) => m.id === id) : undefined;
  const [datos, setDatos] = useState({
    nombre: editando?.nombre ?? '',
    // La dosis se guarda como "1 tableta cada 8 h · 5 días": aquí solo se edita la primera parte.
    dosis: editando?.dosis.replace(/ cada \d+ h · \d+ d[ií]as?$/, '') ?? '',
    duracion: editando?.duracionDias ? String(editando.duracionDias) : '',
    hora: editando?.primeraToma ?? '',
  });
  const [frecuencia, setFrecuencia] = useState(editando?.frecuenciaHoras ?? 8);
  const [recordatorio, setRecordatorio] = useState(editando ? !!editando.recordatorio : true);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));

  const guardar = async () => {
    const nombre = datos.nombre.trim();
    if (!consultaId && !editando) return setError('No encontramos la consulta de este medicamento.');
    if (!nombre) return setError('Escribe el nombre del medicamento.');
    if (!datos.dosis.trim()) return setError('Escribe la dosis de cada toma, por ejemplo "1 tableta".');
    const duracionDias = Number(datos.duracion);
    if (!Number.isInteger(duracionDias) || duracionDias < 1 || duracionDias > 365) {
      return setError('La duración debe ser un número de días entre 1 y 365.');
    }
    const ahora = new Date();
    const hora = datos.hora.trim() ? textoAHora(datos.hora) : [ahora.getHours(), ahora.getMinutes()];
    if (!hora) return setError('La hora de la primera toma debe ser como 08:00.');

    setError('');
    setGuardando(true);
    const cuerpo = {
      nombre,
      dosis: datos.dosis.trim(),
      frecuenciaHoras: frecuencia,
      duracionDias,
      primeraToma: `${String(hora[0]).padStart(2, '0')}:${String(hora[1]).padStart(2, '0')}`,
      recordatorio,
    };
    const r = editando
      ? await actualizarMedicamento(editando.id!, cuerpo)
      : await agregarMedicamento(consultaId!, cuerpo);
    if (r.error) {
      setGuardando(false);
      return setError(r.error);
    }
    // Los avisos los programa <Recordatorios/> al cambiar los datos; aquí solo se pide el permiso.
    if (recordatorio && !(await pedirPermiso())) {
      Alert.alert(
        'Recordatorios desactivados',
        'Guardamos el medicamento, pero no podremos avisarte hasta que permitas las notificaciones en los ajustes del teléfono.',
      );
    }
    setGuardando(false);
    router.back();
  };

  const cambiarEstado = async (accion: () => Promise<{ error?: string }>) => {
    setGuardando(true);
    const r = await accion();
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  const terminar = () => editando && cambiarEstado(() => terminarMedicamento(editando.id!));

  const borrar = async () => {
    if (!editando) return;
    if (!(await confirmar('¿Eliminar este medicamento?', `Se quitará "${editando.nombre}" y sus recordatorios.`))) return;
    cambiarEstado(() => eliminarMedicamento(editando.id!));
  };

  if (id && !editando) {
    return (
      <Pantalla>
        <Encabezado tipo="detalle" titulo="Editar medicamento" />
        <Texto color="tinta-suave">No encontramos este medicamento.</Texto>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo={editando ? 'Editar medicamento' : 'Nuevo medicamento'} sobretitulo={activa?.nombre} />

      <View className="gap-4">
        <Campo
          etiqueta="Medicamento"
          icono="pastilla"
          placeholder="Ej. Omeprazol 20 mg"
          value={datos.nombre}
          onChangeText={cambiar('nombre')}
        />
        <Campo
          etiqueta="Dosis de cada toma"
          icono="lapiz"
          placeholder="Ej. 1 tableta"
          value={datos.dosis}
          onChangeText={cambiar('dosis')}
        />
        <View className="gap-2">
          <Texto variante="etiqueta">Frecuencia</Texto>
          <View className="flex-row flex-wrap gap-2">
            {FRECUENCIAS.map((h) => (
              <Pildora
                key={h}
                texto={`Cada ${h} h`}
                activa={frecuencia === h}
                onPress={() => setFrecuencia(h)}
              />
            ))}
          </View>
        </View>
        <View className="flex-row gap-3">
          <Campo
            className="flex-1"
            etiqueta="Duración (días)"
            icono="calendario"
            placeholder="Ej. 5"
            keyboardType="number-pad"
            value={datos.duracion}
            onChangeText={cambiar('duracion')}
          />
          <Campo
            className="flex-1"
            etiqueta={editando ? 'Hora de la primera toma' : 'Primera toma hoy'}
            icono="reloj"
            placeholder="Ahora (08:00)"
            keyboardType="numbers-and-punctuation"
            value={datos.hora}
            onChangeText={cambiar('hora')}
          />
        </View>

        <View className="flex-row items-center gap-3 rounded-md border-[1.25px] border-borde-suave bg-superficie px-4 py-3">
          <CirculoIcono icono="campana" color="acento" />
          <View className="flex-1 gap-0.5">
            <Texto variante="cuerpoFuerte">Recordatorio</Texto>
            <Texto variante="cuerpoChico" color="tinta-suave">
              Te avisamos en cada toma
            </Texto>
          </View>
          <Switch
            accessibilityLabel="Recordatorio en cada toma"
            value={recordatorio}
            onValueChange={setRecordatorio}
            trackColor={{ true: colores.marca, false: colores['borde-suave'] }}
          />
        </View>
      </View>

      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton
        texto={guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar medicamento'}
        disabled={guardando}
        onPress={guardar}
      />
      {editando?.estado === 'En curso' ? (
        <Boton texto="Marcar como terminado" estilo="secundario" disabled={guardando} onPress={terminar} />
      ) : null}
      {editando ? (
        <Boton texto="Eliminar medicamento" estilo="texto" colorTexto="peligro" disabled={guardando} onPress={borrar} />
      ) : null}
    </Pantalla>
  );
}
