import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import type { Consulta } from '@/data/consultas';
import type { Vacuna } from '@/data/vacunas';
import { deIso, fechaLarga, sumarDias } from '@/lib/fechas';

const CANAL = 'recordatorios';
/** iOS guarda como máximo 64 notificaciones pendientes. */
const MAXIMO = 60;
const HORA_AVISO_VACUNA = 9;

// Las notificaciones también se muestran con la app abierta.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

const disponible = Platform.OS !== 'web';

export async function tienePermiso() {
  if (!disponible) return false;
  return (await Notifications.getPermissionsAsync()).granted;
}

/** Pide permiso si aún no se tiene. Devuelve si se puede avisar al usuario. */
export async function pedirPermiso() {
  if (!disponible) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CANAL, {
      name: 'Recordatorios',
      // eslint-disable-next-line import/namespace -- el enum se reexporta con `export *`
      importance: Notifications.AndroidImportance.HIGH,
    });
  }
  if (await tienePermiso()) return true;
  return (await Notifications.requestPermissionsAsync()).granted;
}

type Aviso = { fecha: Date; titulo: string; cuerpo: string };

/** Tomas de un tratamiento: una cada `frecuenciaHoras`, durante `duracionDias`. */
function avisosDeMedicamentos(consultas: Consulta[], nombreDe: (id: string) => string, ahora: Date) {
  const avisos: Aviso[] = [];
  for (const c of consultas) {
    for (const m of c.medicamentos) {
      const { inicioIso, primeraToma, frecuenciaHoras, duracionDias } = m;
      if (!m.recordatorio || m.estado !== 'En curso') continue;
      if (!inicioIso || !primeraToma || !frecuenciaHoras || !duracionDias) continue;
      const [h, min] = primeraToma.split(':').map(Number);
      const inicio = deIso(inicioIso);
      inicio.setHours(h, min, 0, 0);
      const tomas = Math.floor((duracionDias * 24) / frecuenciaHoras);
      for (let k = 0; k < tomas; k++) {
        const fecha = new Date(inicio.getTime() + k * frecuenciaHoras * 3_600_000);
        if (fecha > ahora) {
          avisos.push({
            fecha,
            titulo: `Medicamento de ${nombreDe(c.mascotaId)}`,
            cuerpo: m.dosis ? `${m.nombre} · ${m.dosis}` : m.nombre,
          });
        }
      }
    }
  }
  return avisos;
}

/** Aviso 3 días antes de cada dosis programada (o ese mismo día si ya falta menos). */
function avisosDeVacunas(vacunas: Vacuna[], nombreDe: (id: string) => string, ahora: Date) {
  const avisos: Aviso[] = [];
  for (const v of vacunas) {
    if (v.estado !== 'proxima') continue;
    const aviso = (iso: string) => {
      const f = deIso(iso);
      f.setHours(HORA_AVISO_VACUNA, 0, 0, 0);
      return f;
    };
    let fecha = aviso(sumarDias(v.fechaIso, -3));
    if (fecha <= ahora) fecha = aviso(v.fechaIso);
    if (fecha <= ahora) continue;
    avisos.push({
      fecha,
      titulo: `Vacuna de ${nombreDe(v.mascotaId)}`,
      cuerpo: `${v.nombre} · ${fechaLarga(v.fechaIso)}`,
    });
  }
  return avisos;
}

/**
 * Reemplaza todos los avisos pendientes por los que corresponden hoy.
 * Se vuelve a llamar cada vez que cambian los datos, así que no se acumulan duplicados
 * y los tratamientos largos se van reponiendo al abrir la app.
 */
export async function reprogramar(
  consultas: Consulta[],
  vacunas: Vacuna[],
  nombreDe: (mascotaId: string) => string,
) {
  if (!(await tienePermiso())) return;
  const ahora = new Date();
  const avisos = [...avisosDeMedicamentos(consultas, nombreDe, ahora), ...avisosDeVacunas(vacunas, nombreDe, ahora)]
    .sort((a, b) => a.fecha.getTime() - b.fecha.getTime())
    .slice(0, MAXIMO);

  await Notifications.cancelAllScheduledNotificationsAsync();
  for (const a of avisos) {
    await Notifications.scheduleNotificationAsync({
      content: { title: a.titulo, body: a.cuerpo },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.fecha, channelId: CANAL },
    });
  }
}

export async function cancelarTodo() {
  if (disponible) await Notifications.cancelAllScheduledNotificationsAsync();
}
