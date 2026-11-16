import { useRouter } from 'expo-router';
import { Pressable, View } from 'react-native';

import { ErrorCarga } from '@/components/ErrorCarga';
import { PantallaCarga } from '@/components/PantallaCarga';
import { useCarga } from '@/datos/carga';
import { Dato } from '@/components/Dato';
import { Encabezado } from '@/components/Encabezado';
import { FotoMascota } from '@/components/FotoMascota';
import { Icono } from '@/components/Icono';
import { Pantalla } from '@/components/Pantalla';
import { SelectorMascota } from '@/components/SelectorMascota';
import { SinMascota } from '@/components/SinMascota';
import { Tarjeta } from '@/components/Tarjeta';
import { TarjetaRegistro } from '@/components/TarjetaRegistro';
import { Texto } from '@/components/Texto';
import { TituloSeccion } from '@/components/TituloSeccion';
import { tiposCuidado } from '@/data/cuidados';
import { useCuidados } from '@/cuidados/proveedor';
import { proximaDosis } from '@/data/vacunas';
import { diasHasta, fechaLarga, hoyIso } from '@/lib/fechas';
import { useVacunas } from '@/vacunas/proveedor';
import { useMascotas } from '@/mascotas/proveedor';

function saludo(hora = new Date().getHours()) {
  return hora < 12 ? 'Buenos días' : hora < 19 ? 'Buenas tardes' : 'Buenas noches';
}

function enCuanto(dias: number) {
  if (dias === 0) return 'Hoy';
  if (dias === 1) return 'Mañana';
  return `En ${dias} días`;
}

/** 08 Inicio */
export default function Inicio() {
  const router = useRouter();
  const { activa: mascota } = useMascotas();
  const { vacunasDe } = useVacunas();
  const { cuidadosDe } = useCuidados();
  const carga = useCarga();
  const proxima = proximaDosis(vacunasDe(mascota?.id));
  if (carga.cargando || (!mascota && carga.error)) {
    return <PantallaCarga titulo="Inicio" carga={carga} />;
  }
  if (!mascota) return <SinMascota titulo="Inicio" />;

  const registrosDeHoy = cuidadosDe(mascota?.id).filter((c) => c.dia === hoyIso()).slice(0, 3);
  const verPerfil = () => router.push({ pathname: '/mascota/[id]', params: { id: mascota.id } });

  return (
    <Pantalla conBarra onRecargar={carga.recargar}>
      <Encabezado
        titulo={saludo()}
        sobretitulo={fechaLarga(hoyIso())}
        accion={{ icono: 'campana', etiqueta: 'Notificaciones' }}
      />

      <SelectorMascota />

      {carga.error ? <ErrorCarga mensaje={carga.error} onReintentar={carga.recargar} /> : null}

      <Tarjeta className="gap-4">
        <View className="flex-row items-center gap-4">
          <FotoMascota mascota={mascota} tamano={72} />
          <View className="flex-1 gap-1">
            <Texto variante="titulo">{mascota.nombre}</Texto>
            <Texto variante="cuerpoChico" color="tinta-suave">
              {mascota.raza} · {mascota.sexo}
            </Texto>
            <Pressable
              accessibilityRole="link"
              hitSlop={8}
              onPress={verPerfil}
              className="flex-row items-center gap-1 self-start">
              <Texto variante="etiqueta" color="enlace">
                Ver perfil
              </Texto>
              <Icono nombre="chevron-der" tamano={16} color="enlace" />
            </Pressable>
          </View>
        </View>
        <View className="flex-row gap-2">
          <Dato icono="pastel" valor={mascota.edad} etiqueta="Edad" />
          <Dato icono="peso" valor={mascota.peso} etiqueta="Peso" />
          <Dato icono="regla" valor={mascota.altura} etiqueta="Altura" />
        </View>
      </Tarjeta>

      {proxima ? (
        <TarjetaRegistro
          icono="vacuna"
          color="acento"
          fondo="acento"
          titulo={`Próxima vacuna: ${proxima.nombre}`}
          detalle={fechaLarga(proxima.fechaIso)}
          valor={enCuanto(diasHasta(proxima.fechaIso))}
          subvalor="Ver cartilla"
          onPress={() => router.navigate('/vacunas')}
        />
      ) : null}

      <TituloSeccion titulo="Hoy" enlace="Ver todo" onPress={() => router.navigate('/cuidados')} />
      <View className="gap-3">
        {registrosDeHoy.map((c) => (
          <TarjetaRegistro
            key={c.id}
            icono={tiposCuidado[c.tipo].icono}
            color={tiposCuidado[c.tipo].color}
            titulo={c.titulo}
            detalle={c.detalle}
            valor={c.valor}
            subvalor={c.subvalor}
            onPress={() => router.push({ pathname: '/cuidados/nuevo', params: { id: c.id } })}
          />
        ))}
        {registrosDeHoy.length === 0 ? (
          <Texto color="tinta-suave" centrado>
            Aún no hay registros de hoy.
          </Texto>
        ) : null}
      </View>
    </Pantalla>
  );
}
