import * as DocumentPicker from 'expo-document-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Fragment, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Campo } from '@/components/Campo';
import { CirculoIcono } from '@/components/CirculoIcono';
import { Encabezado } from '@/components/Encabezado';
import { FilaMedicamento } from '@/components/FilaMedicamento';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { Pildora } from '@/components/Pildora';
import { Divisor, Tarjeta } from '@/components/Tarjeta';
import { Texto } from '@/components/Texto';
import { tiposExamen, type Medicamento, type TipoExamen } from '@/data/consultas';
import { useConsultas, type ArchivoLocal } from '@/consultas/proveedor';
import { confirmar } from '@/lib/confirmar';
import { isoATexto, textoAIso } from '@/lib/fechas';
import { useMascotas } from '@/mascotas/proveedor';

const medicamentoVacio = { nombre: '', dosis: '' };

/** 20 Nueva consulta (con `id` en la ruta: editar los datos básicos de esa consulta). */
export default function NuevaConsulta() {
  const { activa } = useMascotas();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { consultas, agregar, actualizar, eliminar } = useConsultas();
  const editando = id ? consultas.find((c) => c.id === id) : undefined;
  const [datos, setDatos] = useState({
    fecha: editando ? isoATexto(editando.fechaIso) : '',
    veterinario: editando?.veterinario ?? '',
    motivo: editando?.motivo ?? '',
    diagnostico: editando?.diagnostico ?? '',
    peso: editando?.pesoKg != null ? String(editando.pesoKg) : '',
    proximaCita: editando?.proximaCitaIso ? isoATexto(editando.proximaCitaIso) : '',
  });
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));

  const [medicamentos, setMedicamentos] = useState<Medicamento[]>([]);
  const [borrador, setBorrador] = useState<typeof medicamentoVacio | null>(null);
  const [examenes, setExamenes] = useState<TipoExamen[]>([]);

  const agregarMedicamento = () => {
    if (!borrador?.nombre.trim()) return;
    setMedicamentos((lista) => [...lista, { ...borrador, estado: 'En curso' }]);
    setBorrador(null);
  };

  const alternarExamen = (tipo: TipoExamen) =>
    setExamenes((lista) =>
      lista.includes(tipo) ? lista.filter((t) => t !== tipo) : [...lista, tipo],
    );

  const [archivos, setArchivos] = useState<ArchivoLocal[]>([]);
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const adjuntar = async () => {
    const r = await DocumentPicker.getDocumentAsync({
      type: ['application/pdf', 'image/*'],
      multiple: true,
      copyToCacheDirectory: true,
    });
    if (r.canceled) return;
    setArchivos((lista) => [
      ...lista,
      ...r.assets.map((a) => ({ uri: a.uri, nombre: a.name, tipo: a.mimeType })),
    ]);
  };

  const guardar = async () => {
    if (!activa && !editando) return setError('Primero agrega una mascota.');
    const fecha = textoAIso(datos.fecha);
    if (!fecha) return setError('La fecha de la consulta debe ser dd / mm / aaaa y no puede ser futura.');
    const motivo = datos.motivo.trim();
    if (!motivo) return setError('Escribe el motivo de la consulta.');

    let pesoKg: number | null = null;
    if (datos.peso.trim()) {
      pesoKg = Number(datos.peso.replace(',', '.').replace(/[^\d.]/g, ''));
      if (!Number.isFinite(pesoKg) || pesoKg <= 0) return setError('El peso debe ser un número.');
    }

    let proximaCita: string | null = null;
    if (datos.proximaCita.trim()) {
      proximaCita = textoAIso(datos.proximaCita, { futura: true });
      if (!proximaCita || proximaCita <= fecha) {
        return setError('La próxima cita debe ser una fecha dd / mm / aaaa posterior a la consulta.');
      }
    }

    setError('');
    setGuardando(true);
    const r = editando
      ? await actualizar(editando.id, { fecha, veterinario: datos.veterinario.trim(), motivo, diagnostico: datos.diagnostico.trim(), pesoKg, proximaCita })
      : await agregar({
      mascotaId: activa!.id,
      fecha,
      veterinario: datos.veterinario.trim(),
      motivo,
      diagnostico: datos.diagnostico.trim(),
      pesoKg,
      proximaCita,
      medicamentos: medicamentos.map((m) => ({ nombre: m.nombre.trim(), dosis: m.dosis.trim() })),
      examenes,
      archivos,
    });
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  const borrar = async () => {
    if (!editando) return;
    const ok = await confirmar(
      '¿Eliminar esta consulta?',
      `Se borrarán "${editando.motivo}", sus medicamentos, exámenes y archivos. No se puede deshacer.`,
    );
    if (!ok) return;
    setGuardando(true);
    const r = await eliminar(editando.id);
    setGuardando(false);
    if (r.error) return setError(r.error);
    // Vuelve al historial: el detalle de la consulta borrada ya no existe.
    router.dismissTo('/mascota/historial');
  };

  if (id && !editando) {
    return (
      <Pantalla>
        <Encabezado tipo="detalle" titulo="Editar consulta" />
        <Texto color="tinta-suave">No encontramos esta consulta.</Texto>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo={editando ? 'Editar consulta' : 'Nueva consulta'} sobretitulo={activa?.nombre} />

      <View className="gap-4">
        <Campo
          etiqueta="Fecha de la consulta"
          icono="calendario"
          placeholder="dd / mm / aaaa"
          keyboardType="numbers-and-punctuation"
          value={datos.fecha}
          onChangeText={cambiar('fecha')}
        />
        <Campo
          etiqueta="Veterinario o clínica"
          icono="estetoscopio"
          placeholder="Ej. Dra. Ramírez, Clínica Huellitas"
          value={datos.veterinario}
          onChangeText={cambiar('veterinario')}
        />
        <Campo
          etiqueta="Motivo de la consulta"
          icono="alerta"
          placeholder="Ej. Vómito, revisión anual"
          value={datos.motivo}
          onChangeText={cambiar('motivo')}
        />
        <Campo
          etiqueta="Diagnóstico"
          icono="lapiz"
          placeholder="Lo que indicó el veterinario"
          value={datos.diagnostico}
          onChangeText={cambiar('diagnostico')}
        />
        <Campo
          etiqueta="Peso en la consulta (opcional)"
          icono="peso"
          placeholder="0.0 kg"
          keyboardType="decimal-pad"
          value={datos.peso}
          onChangeText={cambiar('peso')}
        />
      </View>

      {/* Al editar, medicamentos, exámenes y archivos se gestionan desde el detalle de la consulta. */}
      {!editando ? (
        <>
      <View className="gap-2">
        <Texto variante="etiqueta">Medicamentos recetados</Texto>
        <Tarjeta className="gap-3">
          {medicamentos.map((m, i) => (
            <Fragment key={`${m.nombre}-${i}`}>
              <FilaMedicamento medicamento={m} mostrarEstado={false} />
              <Divisor />
            </Fragment>
          ))}
          {borrador ? (
            <View className="gap-3">
              <Campo
                etiqueta="Medicamento"
                icono="pastilla"
                placeholder="Ej. Omeprazol 20 mg"
                autoFocus
                value={borrador.nombre}
                onChangeText={(nombre) => setBorrador({ ...borrador, nombre })}
              />
              <Campo
                etiqueta="Dosis y duración"
                icono="reloj"
                placeholder="Ej. 1 tableta cada 8 h · 5 días"
                value={borrador.dosis}
                onChangeText={(dosis) => setBorrador({ ...borrador, dosis })}
              />
              <View className="flex-row gap-3">
                <Boton
                  className="flex-1"
                  texto="Cancelar"
                  estilo="texto"
                  onPress={() => setBorrador(null)}
                />
                <Boton
                  className="flex-1"
                  texto="Agregar"
                  estilo="secundario"
                  onPress={agregarMedicamento}
                />
              </View>
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              hitSlop={8}
              onPress={() => setBorrador(medicamentoVacio)}
              className="flex-row items-center justify-center gap-2 py-1">
              <Icono nombre="mas" tamano={20} color="enlace" />
              <Texto variante="etiqueta" color="enlace">
                Agregar medicamento
              </Texto>
            </Pressable>
          )}
        </Tarjeta>
      </View>

      <View className="gap-2">
        <Texto variante="etiqueta">Exámenes realizados</Texto>
        <View className="flex-row flex-wrap gap-2">
          {tiposExamen.map((tipo) => (
            <Pildora
              key={tipo}
              texto={tipo}
              activa={examenes.includes(tipo)}
              onPress={() => alternarExamen(tipo)}
            />
          ))}
        </View>
      </View>

      <View className="gap-2">
        <Pressable
          accessibilityRole="button"
          onPress={adjuntar}
          className="flex-row items-center gap-3 rounded-md border-[1.25px] border-dashed border-borde bg-suave p-4 active:opacity-70">
          <CirculoIcono icono="clip" color="acento" />
          <View className="flex-1 gap-0.5">
            <Texto variante="cuerpoFuerte">Adjuntar resultados</Texto>
            <Texto variante="cuerpoChico" color="tinta-suave">
              Fotos o PDF de análisis, rayos X o recetas
            </Texto>
          </View>
        </Pressable>
        {archivos.map((a, i) => (
          <View key={`${a.uri}-${i}`} className="flex-row items-center gap-3 px-1">
            <Icono nombre="archivo" tamano={18} color="tinta-suave" />
            <Texto variante="cuerpoChico" className="flex-1" numberOfLines={1}>
              {a.nombre}
            </Texto>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Quitar ${a.nombre}`}
              hitSlop={10}
              onPress={() => setArchivos((l) => l.filter((_, j) => j !== i))}>
              <Icono nombre="cerrar" tamano={18} color="tinta-suave" />
            </Pressable>
          </View>
        ))}
      </View>

        </>
      ) : null}

      <Campo
        etiqueta="Próxima cita (opcional)"
        icono="calendario"
        placeholder="dd / mm / aaaa"
        keyboardType="numbers-and-punctuation"
        value={datos.proximaCita}
        onChangeText={cambiar('proximaCita')}
      />

      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton
        texto={guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar consulta'}
        disabled={guardando}
        onPress={guardar}
      />
      {editando ? (
        <Boton texto="Eliminar consulta" estilo="texto" colorTexto="peligro" disabled={guardando} onPress={borrar} />
      ) : null}
    </Pantalla>
  );
}
