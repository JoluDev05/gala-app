import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';

import { Encabezado } from '@/components/Encabezado';
import { Pantalla } from '@/components/Pantalla';
import { Pildora } from '@/components/Pildora';
import { TarjetaRegistro } from '@/components/TarjetaRegistro';
import { TarjetaTip } from '@/components/TarjetaTip';
import { Texto } from '@/components/Texto';
import { TituloSeccion } from '@/components/TituloSeccion';
import { tipDelDia, tips, type CategoriaTip } from '@/data/tips';

const categorias: CategoriaTip[] = ['Salud', 'Comida', 'Paseos'];

/** 16 Tips */
export default function Tips() {
  const router = useRouter();
  const [categoria, setCategoria] = useState<CategoriaTip | null>(null);
  const abrir = (id: string) => router.push({ pathname: '/tips/[id]', params: { id } });

  const mostrarTipDelDia = !categoria || tipDelDia.categoria === categoria;
  const otros = tips.filter(
    (t) => t.id !== tipDelDia.id && (!categoria || t.categoria === categoria),
  );

  return (
    <Pantalla conBarra>
      <Encabezado
        titulo="Tips de cuidado"
        sobretitulo="Aprende a cuidarla"
        accion={{ icono: 'buscar', etiqueta: 'Buscar tips' }}
      />

      <View className="flex-row flex-wrap gap-2">
        <Pildora texto="Todos" activa={!categoria} onPress={() => setCategoria(null)} />
        {categorias.map((c) => (
          <Pildora key={c} texto={c} activa={categoria === c} onPress={() => setCategoria(c)} />
        ))}
      </View>

      {mostrarTipDelDia ? (
        <>
          <TituloSeccion titulo="Tip del día" />
          <TarjetaTip tip={tipDelDia} onPress={() => abrir(tipDelDia.id)} />
        </>
      ) : null}

      {otros.length > 0 ? (
        <>
          <TituloSeccion titulo="Más tips" enlace="Ver todo" onPress={() => setCategoria(null)} />
          <View className="gap-3">
            {otros.map((t) => (
              <TarjetaRegistro
                key={t.id}
                icono={t.icono}
                color={t.color}
                titulo={t.titulo}
                detalle={`${t.categoria} · ${t.minutos} min`}
                onPress={() => abrir(t.id)}
              />
            ))}
          </View>
        </>
      ) : null}

      {!mostrarTipDelDia && otros.length === 0 ? (
        <Texto color="tinta-suave" centrado>
          Pronto habrá tips de esta categoría.
        </Texto>
      ) : null}
    </Pantalla>
  );
}
