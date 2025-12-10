// src/services/notificationService.ts
import notifee, { 
  TimestampTrigger, 
  TriggerType, 
  AndroidImportance,
  EventType 
} from '@notifee/react-native';
import { Recordatorio } from './reminderService';
import { RecordatorioPlan } from './planService';
import navigationService from './navigationService';

class NotificationService {
  private channelId = 'pet-care-reminders';

  async initialize() {
    await notifee.createChannel({
      id: this.channelId,
      name: 'Recordatorios PetCare',
      importance: AndroidImportance.HIGH,
      sound: 'default',
      vibration: true,
    });

    const settings = await notifee.requestPermission();
    console.log('✅ Permisos de notificación:', settings);
    
    this.setupNotificationHandler();
  }

  private setupNotificationHandler() {
    notifee.onForegroundEvent(({ type, detail }) => {
      if (type === EventType.PRESS) {
        const { idRecordatorio, idRecordatorioPlan, idPlan, screen } = detail.notification?.data || {};
        
        if (idRecordatorioPlan && idPlan && screen === 'PlanDetalle') {
          console.log(`📱 Navegando a detalle del plan ${idPlan}`);
          navigationService.navigateToPlanDetalle(Number(idPlan));
        } else if (screen === 'Recordatorios') {
          navigationService.navigateToRecordatorios('cercanos');
          console.log(`📱 Navegando a Cercanos - Recordatorio ID: ${idRecordatorio}`);
        }
      }
    });

    notifee.onBackgroundEvent(async ({ type, detail }) => {
      if (type === EventType.PRESS) {
        const { idRecordatorioPlan, idPlan, screen } = detail.notification?.data || {};
        
        if (idRecordatorioPlan && idPlan && screen === 'PlanDetalle') {
          console.log(`📱 [Background] Navegando a plan ${idPlan}`);
          navigationService.navigateToPlanDetalle(Number(idPlan));
        } else if (screen === 'Recordatorios') {
          navigationService.navigateToRecordatorios('cercanos');
        }
      }
    });
  }

  /**
   * Programar notificación para recordatorio general
   */
  async programarNotificacion(recordatorio: Recordatorio) {
    if (!recordatorio.idRecordatorio) return;

    const fechaNotificacion = new Date(recordatorio.fechaHora);
    
    if (fechaNotificacion <= new Date()) {
      console.log(`⏭️ Saltando recordatorio pasado: ${recordatorio.titulo}`);
      return;
    }

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: fechaNotificacion.getTime(),
      repeatFrequency: undefined,
      alarmManager: {
        allowWhileIdle: true,
      },
    };

    const icon = this.getTipoIcon(recordatorio.tipo);

    await notifee.createTriggerNotification(
      {
        id: `recordatorio_${recordatorio.idRecordatorio}`,
        title: `${icon} ${recordatorio.titulo}`,
        body: recordatorio.descripcion || 'Recordatorio de PetCare',
        data: {
          idRecordatorio: String(recordatorio.idRecordatorio),
          screen: 'Recordatorios',
          tipo: recordatorio.tipo || 'OTRO',
        },
        android: {
          channelId: this.channelId,
          smallIcon: 'ic_launcher',
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
          showTimestamp: true,
          timestamp: fechaNotificacion.getTime(),
        },
      },
      trigger
    );

    console.log(`📅 Notificación programada: ${recordatorio.titulo} para ${fechaNotificacion.toLocaleString()}`);
  }

  /**
   * Programar notificación para recordatorio de plan
   */
  async programarNotificacionPlan(recordatorio: RecordatorioPlan) {
    if (!recordatorio.idRecordatorioPlan) return;

    const fechaNotificacion = new Date(recordatorio.fechaHora);
    
    if (fechaNotificacion <= new Date()) {
      console.log(`⏭️ Saltando recordatorio de plan pasado: ${recordatorio.titulo}`);
      return;
    }

    const trigger: TimestampTrigger = {
      type: TriggerType.TIMESTAMP,
      timestamp: fechaNotificacion.getTime(),
      repeatFrequency: undefined,
      alarmManager: {
        allowWhileIdle: true,
      },
    };

    const icon = this.getTipoIcon(recordatorio.tipo);

    await notifee.createTriggerNotification(
      {
        id: `recordatorio_plan_${recordatorio.idRecordatorioPlan}`,
        title: `${icon} ${recordatorio.plan.nombre}`, // ✅ Nombre del plan
        body: recordatorio.titulo, // ✅ Título del recordatorio
        data: {
          idRecordatorioPlan: String(recordatorio.idRecordatorioPlan),
          idPlan: String(recordatorio.plan.idPlan), // ✅ ID del plan para navegación
          screen: 'PlanDetalle',
          tipo: recordatorio.tipo || 'OTRO',
        },
        android: {
          channelId: this.channelId,
          smallIcon: 'ic_launcher',
          importance: AndroidImportance.HIGH,
          pressAction: {
            id: 'default',
          },
          showTimestamp: true,
          timestamp: fechaNotificacion.getTime(),
        },
      },
      trigger
    );

    console.log(`📅 Notificación de plan programada: ${recordatorio.titulo} para ${fechaNotificacion.toLocaleString()}`);
  }

  /**
   * Cancelar notificación de recordatorio general
   */
  async cancelarNotificacion(idRecordatorio: number) {
    await notifee.cancelTriggerNotification(`recordatorio_${idRecordatorio}`);
    console.log(`🗑️ Notificación cancelada para recordatorio ${idRecordatorio}`);
  }

  /**
   * Cancelar notificación de recordatorio de plan
   */
  async cancelarNotificacionPlan(idRecordatorioPlan: number) {
    await notifee.cancelTriggerNotification(`recordatorio_plan_${idRecordatorioPlan}`);
    console.log(`🗑️ Notificación de plan cancelada para ${idRecordatorioPlan}`);
  }

  /**
   * Reprogramar notificaciones de recordatorios generales
   */
  async reprogramarNotificaciones(recordatorios: Recordatorio[]) {
    const notificacionesActuales = await notifee.getTriggerNotificationIds();
    const recordatoriosGenerales = notificacionesActuales.filter(id => id.startsWith('recordatorio_') && !id.includes('plan'));
    
    for (const id of recordatoriosGenerales) {
      await notifee.cancelTriggerNotification(id);
    }
    
    const pendientes = recordatorios.filter(r => 
      new Date(r.fechaHora) > new Date()
    );

    for (const recordatorio of pendientes) {
      await this.programarNotificacion(recordatorio);
    }

    console.log(`✅ ${pendientes.length} notificaciones de recordatorios generales reprogramadas`);
  }

  /**
   * Reprogramar notificaciones de recordatorios de planes
   */
  async reprogramarNotificacionesPlanes(recordatorios: RecordatorioPlan[]) {
    const pendientes = recordatorios.filter(r => 
      new Date(r.fechaHora) > new Date() && !r.esCompletado
    );

    for (const recordatorio of pendientes) {
      await this.programarNotificacionPlan(recordatorio);
    }

    console.log(`✅ ${pendientes.length} notificaciones de planes programadas`);
  }

  /**
   * Cancelar todas las notificaciones
   */
  async cancelarTodasLasNotificaciones() {
    await notifee.cancelTriggerNotifications();
    console.log('🗑️ Todas las notificaciones canceladas');
  }

  /**
   * Obtener icono según tipo
   */
  private getTipoIcon(tipo?: string): string {
    const icons: Record<string, string> = {
      COMPRA: '🛒',
      CITA: '📅',
      ADMINISTRATIVO: '📋',
      MEDICAMENTO: '💊',
      LIMPIEZA: '🧹',
      OTRO: '📝',
    };
    return icons[tipo || 'OTRO'] || '📝';
  }

  /**
   * ✅ NUEVO: Limpiar notificaciones vencidas
   */
  async limpiarNotificacionesVencidas() {
    try {
      const todas = await notifee.getTriggerNotifications();
      const ahora = new Date().getTime();
      let canceladas = 0;
      
      for (const notif of todas) {
        // @ts-ignore
        if (notif.trigger?.timestamp && notif.trigger.timestamp < ahora) {
          await notifee.cancelTriggerNotification(notif.notification.id!);
          canceladas++;
        }
      }
      
      if (canceladas > 0) {
        console.log(`🗑️ ${canceladas} notificaciones vencidas eliminadas`);
      }
    } catch (error) {
      console.error('Error limpiando notificaciones vencidas:', error);
    }
  }

  /**
   * ✅ NUEVO: Diagnóstico de notificaciones
   */
  async diagnosticar() {
    try {
      const todas = await notifee.getTriggerNotifications();
      const ids = await notifee.getTriggerNotificationIds();
      
      console.log('📊 === DIAGNÓSTICO DE NOTIFICACIONES ===');
      console.log(`Total programadas: ${ids.length}`);
      
      const recordatoriosGenerales = ids.filter(id => 
        id.startsWith('recordatorio_') && !id.includes('plan')
      ).length;
      
      const recordatoriosPlanes = ids.filter(id => 
        id.includes('plan')
      ).length;
      
      console.log(`  - Recordatorios generales: ${recordatoriosGenerales}`);
      console.log(`  - Recordatorios de planes: ${recordatoriosPlanes}`);
      
      // Mostrar próximas 3 notificaciones
      const proximas = todas
        // @ts-ignore
        .sort((a, b) => (a.trigger?.timestamp || 0) - (b.trigger?.timestamp || 0))
        .slice(0, 3);
      
      console.log('⏰ Próximas notificaciones:');
      proximas.forEach((notif, i) => {
        // @ts-ignore
        const fecha = new Date(notif.trigger?.timestamp || 0);
        console.log(`  ${i+1}. ${notif.notification.title} - ${fecha.toLocaleString()}`);
      });
      
      console.log('=====================================');
    } catch (error) {
      console.error('Error en diagnóstico:', error);
    }
  }
}

export default new NotificationService();
