import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, View } from 'react-native';

import { Boton } from '@/components/Boton';
import { Campo } from '@/components/Campo';
import { Encabezado } from '@/components/Encabezado';
import { Icono } from '@/components/Icono';
import { Opcion } from '@/components/Opcion';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { useConsultas } from '@/consultas/proveedor';
import { useCuidados } from '@/cuidados/proveedor';
import { confirmar } from '@/lib/confirmar';
import { isoATexto, textoAIso } from '@/lib/fechas';
import { useVacunas } from '@/vacunas/proveedor';
import { useMascotas } from '@/mascotas/proveedor';

/** Vacío -> null; número válido -> número; texto inválido o negativo -> undefined. */
function aNumero(texto: string) {
  const limpio = texto.replace(/[^\d.,]/g, '').replace(',', '.');
  if (!limpio) return null;
  const n = Number(limpio);
  return Number.isFinite(n) && n > 0 ? n : undefined;
}

/** 10 Agregar mascota (con `id` en la ruta: editar esa mascota). */
export default function NuevaMascota() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { mascotas, agregar, actualizar, eliminar } = useMascotas();
  const { recargar: recargarVacunas } = useVacunas();
  const { recargar: recargarCuidados } = useCuidados();
  const { recargar: recargarConsultas } = useConsultas();
  const editando = id ? mascotas.find((m) => m.id === id) : undefined;

  const [sexo, setSexo] = useState<'Hembra' | 'Macho'>(editando?.sexo ?? 'Hembra');
  const [datos, setDatos] = useState({
    nombre: editando?.nombre ?? '',
    raza: editando && editando.raza !== 'Sin raza' ? editando.raza : '',
    nacimiento: editando?.nacimientoIso ? isoATexto(editando.nacimientoIso) : '',
    peso: editando?.pesoKg != null ? String(editando.pesoKg) : '',
    altura: editando?.alturaCm != null ? String(editando.alturaCm) : '',
  });
  const cambiar = (campo: keyof typeof datos) => (valor: string) =>
    setDatos((d) => ({ ...d, [campo]: valor }));

  // En edición, `foto` solo se llena si se elige una nueva; la actual se muestra aparte.
  const [foto, setFoto] = useState<string>();
  const fotoMostrada = foto ?? editando?.fotoUrl;
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const elegirFoto = async () => {
    const r = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });
    if (!r.canceled) setFoto(r.assets[0].uri);
  };

  const guardar = async () => {
    const nombre = datos.nombre.trim();
    if (!nombre) return setError('Escribe el nombre de tu mascota.');

    let nacimiento: string | null = null;
    if (datos.nacimiento.trim()) {
      nacimiento = textoAIso(datos.nacimiento);
      if (!nacimiento) return setError('La fecha debe ser dd / mm / aaaa y no puede ser futura.');
    }
    const pesoKg = aNumero(datos.peso);
    const alturaCm = aNumero(datos.altura);
    if (pesoKg === undefined || alturaCm === undefined) {
      return setError('El peso y la altura deben ser números.');
    }

    setError('');
    setGuardando(true);
    const cuerpo = { nombre, raza: datos.raza.trim(), sexo, nacimiento, pesoKg, alturaCm, fotoUri: foto };
    const r = editando ? await actualizar(editando.id, cuerpo) : await agregar(cuerpo);
    setGuardando(false);
    if (r.error) return setError(r.error);
    router.back();
  };

  const borrar = async () => {
    if (!editando) return;
    const ok = await confirmar(
      `¿Eliminar a ${editando.nombre}?`,
      'Se borrarán también sus vacunas, cuidados, consultas y archivos. No se puede deshacer.',
    );
    if (!ok) return;
    setGuardando(true);
    const r = await eliminar(editando.id);
    if (r.error) {
      setGuardando(false);
      return setError(r.error);
    }
    await Promise.all([recargarVacunas(), recargarCuidados(), recargarConsultas()]);
    // Vuelve a la lista: el perfil de la mascota borrada ya no existe.
    router.dismissTo('/mascota');
  };

  if (id && !editando) {
    return (
      <Pantalla>
        <Encabezado tipo="detalle" titulo="Editar mascota" />
        <Texto color="tinta-suave">No encontramos esta mascota.</Texto>
      </Pantalla>
    );
  }

  return (
    <Pantalla>
      <Encabezado tipo="detalle" titulo={editando ? 'Editar mascota' : 'Nueva mascota'} />

      <Pressable accessibilityRole="button" onPress={elegirFoto} className="items-center gap-2 self-center">
        <View className="h-[88px] w-[88px] items-center justify-center overflow-hidden rounded-full border-[1.25px] border-dashed border-borde bg-suave">
          {fotoMostrada ? (
            <Image source={{ uri: fotoMostrada }} accessibilityIgnoresInvertColors className="h-full w-full" />
          ) : (
            <Icono nombre="camara" tamano={28} color="tinta-suave" />
          )}
        </View>
        <Texto variante="etiqueta" color="enlace">
          {fotoMostrada ? 'Cambiar foto' : 'Agregar foto'}
        </Texto>
      </Pressable>

      <View className="gap-4">
        <Campo
          etiqueta="Nombre"
          icono="huella"
          placeholder="Ej. Gala"
          value={datos.nombre}
          onChangeText={cambiar('nombre')}
        />
        <Campo
          etiqueta="Raza"
          icono="perro"
          iconoFinal="chevron-der"
          placeholder="Busca o escribe la raza"
          value={datos.raza}
          onChangeText={cambiar('raza')}
        />
        <View className="gap-2">
          <Texto variante="etiqueta">Sexo</Texto>
          <View accessibilityRole="radiogroup" className="flex-row gap-3">
            <Opcion
              texto="Hembra"
              icono="perro"
              color="rosa"
              seleccionada={sexo === 'Hembra'}
              onPress={() => setSexo('Hembra')}
            />
            <Opcion
              texto="Macho"
              icono="perro"
              color="azul"
              seleccionada={sexo === 'Macho'}
              onPress={() => setSexo('Macho')}
            />
          </View>
        </View>
        <Campo
          etiqueta="Fecha de nacimiento"
          icono="calendario"
          placeholder="dd / mm / aaaa"
          keyboardType="numbers-and-punctuation"
          value={datos.nacimiento}
          onChangeText={cambiar('nacimiento')}
        />
        <View className="flex-row gap-3">
          <Campo
            className="flex-1"
            etiqueta="Peso"
            icono="peso"
            placeholder="0.0 kg"
            keyboardType="decimal-pad"
            value={datos.peso}
            onChangeText={cambiar('peso')}
          />
          <Campo
            className="flex-1"
            etiqueta="Altura"
            icono="regla"
            placeholder="0 cm"
            keyboardType="decimal-pad"
            value={datos.altura}
            onChangeText={cambiar('altura')}
          />
        </View>
      </View>

      {error ? (
        <Texto variante="cuerpoChico" color="peligro" accessibilityLiveRegion="polite">
          {error}
        </Texto>
      ) : null}
      <Boton
        texto={guardando ? 'Guardando…' : editando ? 'Guardar cambios' : 'Guardar mascota'}
        disabled={guardando}
        onPress={guardar}
      />
      {editando ? (
        <Boton texto="Eliminar mascota" estilo="texto" colorTexto="peligro" disabled={guardando} onPress={borrar} />
      ) : null}
    </Pantalla>
  );
}
