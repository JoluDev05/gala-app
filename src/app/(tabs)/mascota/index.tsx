import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ErrorCarga } from '@/components/ErrorCarga';
import { PantallaCarga } from '@/components/PantallaCarga';
import { useCarga } from '@/datos/carga';
import { useSesion } from '@/auth/sesion';
import { Boton } from '@/components/Boton';
import { CirculoIcono } from '@/components/CirculoIcono';
import { Encabezado } from '@/components/Encabezado';
import { MascotaEnLista } from '@/components/MascotaEnLista';
import { Pantalla } from '@/components/Pantalla';
import { Texto } from '@/components/Texto';
import { useMascotas } from '@/mascotas/proveedor';

/** 09 Mis mascotas */
export default function MisMascotas() {
  const router = useRouter();
  const { cerrarSesion } = useSesion();
  const { mascotas } = useMascotas();
  const carga = useCarga();
  const agregar = () => router.push('/mascotas/nueva');

  if (carga.cargando || (mascotas.length === 0 && carga.error)) {
    return <PantallaCarga titulo="Mis mascotas" carga={carga} />;
  }

  return (
    <Pantalla conBarra onRecargar={carga.recargar}>
      <Encabezado
        titulo="Mis mascotas"
        sobretitulo="Tus perros"
        accion={{ icono: 'mas', etiqueta: 'Agregar mascota', onPress: agregar }}
      />

      {carga.error ? <ErrorCarga mensaje={carga.error} onReintentar={carga.recargar} /> : null}

      <View className="gap-3">
        {mascotas.map((m) => (
          <MascotaEnLista
            key={m.id}
            mascota={m}
            onPress={() => router.push({ pathname: '/mascota/[id]', params: { id: m.id } })}
          />
        ))}
      </View>

      <Pressable
        accessibilityRole="button"
        onPress={agregar}
        className="flex-row items-center justify-center gap-3 rounded-lg border-[1.25px] border-dashed border-borde px-4 py-6 active:opacity-70">
        <CirculoIcono icono="mas" color="marca" />
        <View className="gap-0.5">
          <Texto variante="cuerpoFuerte">Agregar otra mascota</Texto>
          <Texto variante="cuerpoChico" color="tinta-suave">
            Registra edad, raza y peso
          </Texto>
        </View>
      </Pressable>

      <Boton texto="Cerrar sesión" estilo="texto" onPress={cerrarSesion} />
    </Pantalla>
  );
}
