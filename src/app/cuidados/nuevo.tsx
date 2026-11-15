import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Campo } from '@/components/Campo';
import { Encabezado } from '@/components/Encabezado';
import { Opcion } from '@/components/Opcion';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { horaDe, tiposCuidado, type TipoCuidado } from '@/data/cuidados';
import { useCuidados } from '@/cuidados/proveedor';
import { confirmar } from '@/lib/confirmar';
import { hoyIso, isoATexto, textoAHora, textoAIso } from '@/lib/fechas';
import { useMascotas } from '@/mascotas/proveedor';

const tipos = Object.keys(tiposCuidado) as TipoCuidado[];

/** Campo que cambia según el tipo de cuidado. */
const campoExtra: Record<TipoCuidado, { etiqueta: string; placeholder: string } | null> = {
  paseo: { etiqueta: 'Distancia (km)', placeholder: 'Ej. 3.1' },
  comida: { etiqueta: 'Cantidad (gramos)', placeholder: 'Ej. 250' },
  juntos: null,
};

/** Vacío -> null; número positivo -> número; cualquier otra cosa -> undefined. */
function aDecimal(texto: string) {
  const limpio = texto.replace(',', '.').trim();
  if (!limpio) return null;
  const n = Number(limpio);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

function aEntero(texto: string) {
  const n = aDecimal(texto);
  return n == null ? n : Number.isInteger(n) ? n : undefined;
}

/** 15 Registrar cuidado (con `id` en la ruta: editar ese registro). */
export default function NuevoCuidado() {
  const { activa } = useMascotas();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { cuidados, agregar, actualizar, eliminar } = useCuidados();
  const editando = id ? cuidados.find((c) => c.id === id) : undefined;
  const [tipo, setTipo] = useState<TipoCuidado>(editando?.tipo ?? 'paseo');
  const [datos, setDatos] = useState({
    fecha: isoATexto(editando?.dia ?? hoyIso()),
    hora: editando ? horaDe(editando.ocurridoEn) : '',
    duracion: editando?.minutos ? String(editando.minutos) : '',
    extra: editando ? String((editando.tipo === 'paseo' ? editando.km : editando.gramos) || '') : '',
    notas: editando?.notas ?? '',
  });
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));
  const extra = campoExtra[tipo];

  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const guardar = async () => {
    if (!activa) return setError('Primero agrega una mascota.');
    const fechaIso = textoAIso(datos.fecha);
    if (!fechaIso) return setError('La fecha debe ser dd / mm / aaaa y no puede ser futura.');

    const ahora = new Date();
    const hora = datos.hora.trim() ? textoAHora(datos.hora) : [ahora.getHours(), ahora.getMinutes()];
    if (!hora) return setError('La hora debe ser como 07:30.');

    const duracionMin = aEntero(datos.duracion);
    const cantidad = extra ? aDecimal(datos.extra) : null;
    if (duracionMin === undefined) return setError('La duración debe ser un número de minutos.');
    if (cantidad === undefined) return setError(`${extra?.etiqueta} debe ser un número.`);

    const [a, m, d] = fechaIso.split('-').map(Number);
    const cuando = new Date(a, m - 1, d, hora[0], hora[1]);
    if (cuando.getTime() > ahora.getTime() + 60_000) return setError('La hora no puede ser futura.');

    setError('');
    setGuardando(true);
    const cuerpo = {
      mascotaId: editando?.mascotaId ?? activa.id,
      tipo,
      cuando,
      duracionMin,
      distanciaKm: tipo === 'paseo' ? cantidad : null,
      cantidadG: tipo === 'comida' && cantidad != null ? Math.round(cantidad) : null,
      notas: datos.notas.trim(),
    };
    const r = editando ? await actualizar(editando.id, cuerpo) : await agregar(cuerpo);
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  const borrar = async () => {
    if (!editando) return;
    if (!(await confirmar('¿Eliminar este registro?', `Se quitará "${editando.titulo}" de los cuidados.`))) return;
    setGuardando(true);
    const r = await eliminar(editando.id);
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  if (id && !editando) {
    return (
      <Pantalla>
        <Encabezado tipo="detalle" titulo="Editar registro" />
        <Texto color="tinta-suave">No encontramos este registro.</Texto>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo={editando ? 'Editar registro' : 'Nuevo registro'} sobretitulo={activa?.nombre} />

      <View className="gap-2">
        <Texto variante="etiqueta">¿Qué hicieron?</Texto>
        <View accessibilityRole="radiogroup" className="flex-row gap-2">
          {tipos.map((t) => (
            <Opcion
              key={t}
              texto={tiposCuidado[t].nombre}
              icono={tiposCuidado[t].icono}
              color={tiposCuidado[t].color}
              seleccionada={tipo === t}
              onPress={() => {
                setTipo(t);
                // La cantidad cambia de unidad (km / gramos) según el tipo.
                setDatos((d) => ({ ...d, extra: '' }));
              }}
            />
          ))}
        </View>
      </View>

      <View className="gap-4">
        <Campo
          etiqueta="Fecha"
          icono="calendario"
          placeholder="dd / mm / aaaa"
          keyboardType="numbers-and-punctuation"
          value={datos.fecha}
          onChangeText={cambiar('fecha')}
        />
        <View className="flex-row gap-3">
          <Campo
            className="flex-1"
            etiqueta="Hora"
            icono="reloj"
            placeholder="Ahora (07:30)"
            keyboardType="numbers-and-punctuation"
            value={datos.hora}
            onChangeText={cambiar('hora')}
          />
          <Campo
            className="flex-1"
            etiqueta="Duración"
            icono="reloj"
            placeholder="Minutos"
            keyboardType="number-pad"
            value={datos.duracion}
            onChangeText={cambiar('duracion')}
          />
        </View>
        {extra ? (
          <Campo
            etiqueta={extra.etiqueta}
            icono={tipo === 'paseo' ? 'ubicacion' : 'comida'}
            placeholder={extra.placeholder}
            keyboardType="decimal-pad"
            value={datos.extra}
            onChangeText={cambiar('extra')}
          />
        ) : null}
        <Campo
          etiqueta="Notas"
          icono="lapiz"
          placeholder="Ej. Le encantó el parque nuevo"
          value={datos.notas}
          onChangeText={cambiar('notas')}
        />
      </View>

      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton
        texto={guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar registro'}
        disabled={guardando}
        onPress={guardar}
      />
      {editando ? (
        <Boton texto="Eliminar registro" estilo="texto" colorTexto="peligro" disabled={guardando} onPress={borrar} />
      ) : null}
    </Pantalla>
  );
}
