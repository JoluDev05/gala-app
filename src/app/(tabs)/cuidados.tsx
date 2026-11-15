import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Encabezado } from '@/components/Encabezado';
import { SelectorMascota } from '@/components/SelectorMascota';
import { Pantalla } from '@/components/Pantalla';
import { Pildora } from '@/components/Pildora';
import { ResumenDato } from '@/components/ResumenDato';
import { SinMascota } from '@/components/SinMascota';
import { TarjetaRegistro } from '@/components/TarjetaRegistro';
import { Texto } from '@/components/Texto';
import { TituloSeccion } from '@/components/TituloSeccion';
import { resumenDelDia, tiposCuidado, type TipoCuidado } from '@/data/cuidados';
import { useCuidados } from '@/cuidados/proveedor';
import { diasHasta, fechaLarga, hoyIso } from '@/lib/fechas';
import { useMascotas } from '@/mascotas/proveedor';

const filtros: { texto: string; tipo: TipoCuidado | null }[] = [
  { texto: 'Todos', tipo: null },
  { texto: tiposCuidado.paseo.filtro, tipo: 'paseo' },
  { texto: tiposCuidado.comida.filtro, tipo: 'comida' },
  { texto: tiposCuidado.juntos.filtro, tipo: 'juntos' },
];

function etiquetaDia(iso: string) {
  const d = diasHasta(iso);
  return d === 0 ? 'Hoy' : d === -1 ? 'Ayer' : fechaLarga(iso);
}

/** 14 Cuidados */
export default function Cuidados() {
  const { activa } = useMascotas();
  const router = useRouter();
  const [filtro, setFiltro] = useState<TipoCuidado | null>(null);
  const { cuidadosDe } = useCuidados();
  const todos = cuidadosDe(activa?.id);
  const resumenHoy = resumenDelDia(todos, hoyIso());
  const visibles = todos.filter((c) => !filtro || c.tipo === filtro);
  // Ya vienen del más reciente al más antiguo: se agrupan por día en ese orden.
  const dias: { dia: string; registros: typeof visibles }[] = [];
  for (const c of visibles) {
    const ultimo = dias[dias.length - 1];
    if (ultimo?.dia === c.dia) ultimo.registros.push(c);
    else dias.push({ dia: c.dia, registros: [c] });
  }

  if (!activa) return <SinMascota titulo="Cuidados" />;

  return (
    <Pantalla conBarra>
      <Encabezado
        titulo="Cuidados"
        sobretitulo={activa?.nombre}
        accion={{
          icono: 'mas',
          etiqueta: 'Registrar cuidado',
          onPress: () => router.push('/cuidados/nuevo'),
        }}
      />

      <SelectorMascota />

      <View className="flex-row flex-wrap gap-2">
        {filtros.map((f) => (
          <Pildora
            key={f.texto}
            texto={f.texto}
            activa={filtro === f.tipo}
            onPress={() => setFiltro(f.tipo)}
          />
        ))}
      </View>

      <View className="flex-row gap-2">
        {resumenHoy.map((r) => (
          <ResumenDato
            key={r.tipo}
            icono={tiposCuidado[r.tipo].icono}
            color={tiposCuidado[r.tipo].color}
            valor={r.valor}
            etiqueta={r.etiqueta}
          />
        ))}
      </View>

      {dias.map(({ dia, registros }) => (
        <View key={dia} className="gap-5">
          <TituloSeccion titulo={etiquetaDia(dia)} />
          <View className="gap-3">
            {registros.map((c) => (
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
          </View>
        </View>
      ))}

      {dias.length === 0 ? (
        <Texto color="tinta-suave" centrado>
          Aún no hay registros de este tipo.
        </Texto>
      ) : null}
    </Pantalla>
  );
}
