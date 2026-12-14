import * as Notifications from 'expo-notifications';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import { avisosActivos } from '../db/ajustes';
import { avisosDe } from './avisos';

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: false, shouldSetBadge: false }),
});

export type EstadoPermiso = 'concedido' | 'denegado' | 'pendiente';

export async function estadoPermiso(): Promise<EstadoPermiso> {
  const p = await Notifications.getPermissionsAsync();
  if (p.granted) return 'concedido';
  return p.canAskAgain ? 'pendiente' : 'denegado';
}

export async function pedirPermiso(): Promise<EstadoPermiso> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('alquileres', {
      name: 'Cobros y vencimientos',
      // eslint-disable-next-line import/namespace -- el enum sí se exporta (export *), el linter no lo resuelve
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  const p = await Notifications.requestPermissionsAsync();
  return p.granted ? 'concedido' : p.canAskAgain ? 'pendiente' : 'denegado';
}

/**
 * Cancela y vuelve a programar todos los avisos locales (F5-T2).
 * Se llama al abrir la app y cada vez que cambia un inquilino. Sin permiso o con avisos apagados solo cancela.
 */
export async function reprogramarAvisos(db: SQLiteDatabase): Promise<number> {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!(await avisosActivos(db)) || (await estadoPermiso()) !== 'concedido') return 0;
    const filas = await db.getAllAsync<{ id: number; nombre: string; propiedad: string; dia_cobro: number; fin_contrato: string | null }>(
      `SELECT i.id, i.nombre, p.nombre AS propiedad, i.dia_cobro, i.fin_contrato
       FROM inquilinos i JOIN propiedades p ON p.id = i.propiedad_id WHERE i.fecha_baja IS NULL`,
    );
    let total = 0;
    for (const f of filas) {
      const avisos = avisosDe({ id: f.id, nombre: f.nombre, propiedad: f.propiedad, diaCobro: f.dia_cobro, finContrato: f.fin_contrato });
      for (const a of avisos) {
        await Notifications.scheduleNotificationAsync({
          content: { title: a.titulo, body: a.cuerpo },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: a.fecha, channelId: 'alquileres' },
        });
        total++;
      }
    }
    return total;
  } catch {
    return 0; // los avisos nunca deben romper la app (p. ej. navegador o Expo Go sin soporte)
  }
}
