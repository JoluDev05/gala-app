import {
  Bell,
  Cake,
  Calendar,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock,
  Dog,
  Droplet,
  Eye,
  EyeOff,
  FileText,
  Heart,
  House,
  Lightbulb,
  Lock,
  Mail,
  MapPin,
  NotebookText,
  Paperclip,
  PawPrint,
  Pencil,
  Pill,
  Plus,
  Ruler,
  Search,
  Smile,
  Soup,
  Stethoscope,
  Syringe,
  User,
  Weight,
  X,
} from 'lucide-react-native';

import type { NombreColor } from '@/theme/paletas';
import { useTema } from '@/theme/tema';

/** Mismos nombres que los componentes "Icono/..." de Figma. */
const iconos = {
  inicio: House,
  diario: NotebookText,
  vacuna: Syringe,
  tip: Lightbulb,
  perro: Dog,
  huella: PawPrint,
  corazon: Heart,
  comida: Soup,
  sonrisa: Smile,
  reloj: Clock,
  calendario: Calendar,
  mas: Plus,
  'chevron-der': ChevronRight,
  'chevron-izq': ChevronLeft,
  campana: Bell,
  ojo: Eye,
  'ojo-cerrado': EyeOff,
  correo: Mail,
  candado: Lock,
  usuario: User,
  peso: Weight,
  regla: Ruler,
  pastel: Cake,
  check: Check,
  alerta: CircleAlert,
  camara: Camera,
  buscar: Search,
  lapiz: Pencil,
  ubicacion: MapPin,
  estetoscopio: Stethoscope,
  pastilla: Pill,
  gota: Droplet,
  archivo: FileText,
  clip: Paperclip,
  cerrar: X,
};

export type NombreIcono = keyof typeof iconos;

type Props = {
  nombre: NombreIcono;
  color?: NombreColor;
  tamano?: number;
};

export function Icono({ nombre, color = 'tinta', tamano = 24 }: Props) {
  const { colores } = useTema();
  const Componente = iconos[nombre];
  return <Componente color={colores[color]} size={tamano} strokeWidth={1.75} />;
}
