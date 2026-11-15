import type { ColorCirculo } from '@/components/CirculoIcono';
import type { NombreIcono } from '@/components/Icono';

export type CategoriaTip = 'Salud' | 'Comida' | 'Paseos';

export type Tip = {
  id: string;
  categoria: CategoriaTip;
  titulo: string;
  descripcion: string;
  minutos: number;
  icono: NombreIcono;
  color: ColorCirculo;
  introduccion: string;
  pasos: string[];
};

export const tips: Tip[] = [
  {
    id: 'almohadillas',
    categoria: 'Salud',
    titulo: 'Cuida sus almohadillas en días de calor',
    descripcion:
      'El pavimento puede quemar sus patas. Pasea temprano o al atardecer y revisa sus almohadillas al volver.',
    minutos: 3,
    icono: 'corazon',
    color: 'verde',
    introduccion:
      'El pavimento y la arena pueden alcanzar temperaturas que lastiman las patas de tu perro, incluso cuando el aire no se siente tan caliente.',
    pasos: [
      'Pon el dorso de tu mano en el suelo 7 segundos: si te quema, a él también.',
      'Pasea temprano o al atardecer.',
      'Revisa sus almohadillas al volver y busca grietas o rojeces.',
      'Lleva agua fresca en paseos largos.',
    ],
  },
  {
    id: 'agua',
    categoria: 'Comida',
    titulo: '¿Cuánta agua necesita al día?',
    descripcion: 'Una guía rápida según su peso y su actividad.',
    minutos: 2,
    icono: 'comida',
    color: 'amarillo',
    introduccion:
      'Como referencia, un perro sano toma entre 50 y 60 ml de agua por cada kilo de peso al día, y más si hace calor o tuvo mucha actividad.',
    pasos: [
      'Deja siempre agua limpia y fresca a su alcance.',
      'Lava su plato de agua todos los días.',
      'Lleva agua en paseos de más de 30 minutos.',
      'Si de pronto toma mucha más o mucha menos agua, coméntalo con tu veterinario.',
    ],
  },
  {
    id: 'dientes',
    categoria: 'Salud',
    titulo: 'Cómo cepillar sus dientes',
    descripcion: 'Un hábito de pocos minutos que evita el sarro y el mal aliento.',
    minutos: 4,
    icono: 'corazon',
    color: 'verde',
    introduccion:
      'Cepillar sus dientes varias veces por semana ayuda a prevenir el sarro y las enfermedades de las encías.',
    pasos: [
      'Usa pasta dental para perros; la de personas puede hacerle daño.',
      'Empieza poco a poco: deja que huela y pruebe la pasta.',
      'Cepilla con movimientos suaves, sobre todo junto a la encía.',
      'Termina con un premio para que lo asocie con algo bueno.',
    ],
  },
  {
    id: 'mayores',
    categoria: 'Paseos',
    titulo: 'Paseos con perros mayores',
    descripcion: 'Cómo adaptar la rutina cuando ya no tiene la misma energía.',
    minutos: 3,
    icono: 'huella',
    color: 'azul',
    introduccion:
      'Los perros mayores siguen necesitando moverse, pero a otro ritmo. Paseos más cortos y frecuentes cuidan sus articulaciones.',
    pasos: [
      'Prefiere varios paseos cortos a uno largo.',
      'Deja que marque el ritmo y que se detenga a oler.',
      'Evita escaleras y superficies resbalosas.',
      'Si notas cojera o cansancio fuera de lo normal, consulta a tu veterinario.',
    ],
  },
];

export const tipDelDia = tips[0];

export function buscarTip(id: string | undefined) {
  return tips.find((t) => t.id === id) ?? tipDelDia;
}
