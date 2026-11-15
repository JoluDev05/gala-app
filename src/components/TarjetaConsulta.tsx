import { Pressable, View } from 'react-native';

import { lugarDe, type Consulta } from '@/data/consultas';

import { Etiqueta } from './Etiqueta';
import { Icono } from './Icono';
import { Texto } from './Texto';

const plural = (n: number, uno: string, varios: string) => `${n} ${n === 1 ? uno : varios}`;

/** Texto de la etiqueta de exámenes: "Examen de sangre", "Rayos X", "2 exámenes"... */
function resumenExamenes(c: Consulta) {
  const tipos = [...new Set(c.examenes.map((e) => e.tipo))];
  if (tipos.length > 1) return plural(c.examenes.length, 'examen', 'exámenes');
  const tipo = tipos[0];
  return tipo === 'Rayos X' || tipo === 'Ultrasonido' || tipo === 'Otro'
    ? tipo
    : `Examen de ${tipo.toLowerCase()}`;
}

type Props = { consulta: Consulta; onPress?: () => void };

/** Consulta veterinaria en el historial médico. */
export function TarjetaConsulta({ consulta, onPress }: Props) {
  const { medicamentos, examenes, archivos } = consulta;
  const hayEtiquetas = medicamentos.length > 0 || examenes.length > 0 || archivos > 0;

  return (
    <Pressable
      onPress={onPress}
      className="gap-3 rounded-lg border border-borde bg-superficie p-4 active:opacity-80">
      <View className="flex-row items-center gap-3">
        <View className="h-14 w-[52px] items-center justify-center rounded-md bg-acento">
          <Texto variante="titulo">{consulta.dia}</Texto>
          <Texto variante="sobretitulo" color="tinta-suave">
            {consulta.mes}
          </Texto>
        </View>
        <View className="flex-1 gap-1">
          <Texto variante="cuerpoFuerte">{consulta.motivo}</Texto>
          <Texto variante="cuerpoChico" color="tinta-suave">
            {lugarDe(consulta)}
          </Texto>
        </View>
        <Icono nombre="chevron-der" tamano={20} color="tinta-suave" />
      </View>
      {hayEtiquetas ? (
        <View className="flex-row flex-wrap gap-2">
          {medicamentos.length > 0 ? (
            <Etiqueta
              icono="pastilla"
              texto={plural(medicamentos.length, 'medicamento', 'medicamentos')}
            />
          ) : null}
          {examenes.length > 0 ? <Etiqueta icono="gota" texto={resumenExamenes(consulta)} /> : null}
          {archivos > 0 ? (
            <Etiqueta icono="clip" texto={plural(archivos, 'archivo', 'archivos')} />
          ) : null}
        </View>
      ) : null}
    </Pressable>
  );
}
