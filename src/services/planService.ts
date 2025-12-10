// src/services/planService.ts
import { API_CONFIG, getFullUrl } from './api.config';

export type TipoRecordatorio = 
  | 'COMPRA' 
  | 'CITA' 
  | 'ADMINISTRATIVO' 
  | 'MEDICAMENTO' 
  | 'LIMPIEZA' 
  | 'OTRO';

export type Repeticion = 
  | 'NINGUNO' 
  | 'DIARIO' 
  | 'SEMANAL' 
  | 'MENSUAL' 
  | 'ANUAL';

export interface Mascota {
  idMascota: number;
  nombre: string;
  especie: string;
  foto: string;
}

export interface RecordatorioPlanSimple {
  idRecordatorioPlan: number;
  titulo: string;
  fechaHora: string;
  tipo: string;
  esCompletado: boolean;
  esCercano: boolean;
  esVencido: boolean;
}

export interface Plan {
  idPlan: number;
  nombre: string;
  descripcion: string;
  icono: string;
  mascota: Mascota;
  totalRecordatorios: number;
  completados: number;
  pendientes: number;
  porcentajeProgreso: number;
  proximoRecordatorio?: RecordatorioPlanSimple;
  activo: boolean;
  fechaCreacion: string;
  fechaActualizacion?: string;
}

export interface PlanRequest {
  nombre: string;
  descripcion?: string;
  icono: string;
  idMascota: number;
}

export interface RecordatorioPlan {
  idRecordatorioPlan: number;
  titulo: string;
  descripcion: string;
  fechaHora: string;
  tipo: TipoRecordatorio;
  repetir: Repeticion;
  notas: string;
  plan: {
    idPlan: number;
    nombre: string;
    icono: string;
    mascota: Mascota;
  };
  activo: boolean;
  esCompletado: boolean;
  fechaCompletado?: string;
  esVencido: boolean;
  esCercano: boolean;
  fechaCreacion: string;
  fechaActualizacion?: string;
  
  // ✅ NUEVOS campos para repeticiones (igual que RecordatoriosGenerales)
  tieneRepeticionPendiente?: boolean;
  siguienteFecha?: string;
}

export interface RecordatorioPlanRequest {
  titulo: string;
  descripcion?: string;
  fechaHora: string;
  tipo: TipoRecordatorio;
  repetir: Repeticion;
  notas?: string;
  idPlan: number;
}

export interface ValidationErrors {
  [field: string]: string;
}

export interface ErrorResponse {
  error: string;
  mensaje?: string;
  status: number;
  errores?: ValidationErrors;
}

class PlanService {
  // ===== OBTENER PLANES =====

  async getPlanes(alias: string): Promise<Plan[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.LIST), {
        method: 'GET',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener planes');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  async getPlanById(alias: string, idPlan: number): Promise<Plan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.GET_BY_ID(idPlan)), {
        method: 'GET',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Plan no encontrado');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  async getPlanesPorMascota(alias: string, idMascota: number): Promise<Plan[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.BY_PET(idMascota)), {
        method: 'GET',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener planes de la mascota');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  async buscarPlanes(alias: string, query: string): Promise<Plan[]> {
    try {
      const response = await fetch(getFullUrl(`${API_CONFIG.ENDPOINTS.PLANS.SEARCH}?query=${encodeURIComponent(query)}`), {
        method: 'GET',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al buscar planes');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // ===== CREAR PLAN =====

  async createPlan(alias: string, plan: PlanRequest): Promise<Plan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.CREATE), {
        method: 'POST',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(plan),
      });

      const data = await response.json();

      if (!response.ok) {
        throw this.handleErrorResponse(data);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // ===== ACTUALIZAR PLAN =====

  async updatePlan(alias: string, idPlan: number, plan: PlanRequest): Promise<Plan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.UPDATE(idPlan)), {
        method: 'PUT',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(plan),
      });

      const data = await response.json();

      if (!response.ok) {
        throw this.handleErrorResponse(data);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // ===== ELIMINAR PLAN =====

  async deletePlan(alias: string, idPlan: number): Promise<void> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.DELETE(idPlan)), {
        method: 'DELETE',
        headers: {
          'alias': alias,
        },
      });

      if (!response.ok) {
        throw new Error('Error al eliminar plan');
      }
    } catch (error) {
      throw error;
    }
  }

  // ===== RECORDATORIOS DE PLAN =====

  async getRecordatoriosPorPlan(alias: string, idPlan: number): Promise<RecordatorioPlan[]> {
    try {
      const url = `${API_CONFIG.BASE_URL}/api/planes/${idPlan}/recordatorios`;
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener recordatorios del plan');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  async createRecordatorioPlan(alias: string, recordatorio: RecordatorioPlanRequest): Promise<RecordatorioPlan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.CREATE_REMINDER), {
        method: 'POST',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recordatorio),
      });

      const data = await response.json();

      if (!response.ok) {
        throw this.handleErrorResponse(data);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  async updateRecordatorioPlan(alias: string, idRecordatorioPlan: number, recordatorio: RecordatorioPlanRequest): Promise<RecordatorioPlan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.UPDATE_REMINDER(idRecordatorioPlan)), {
        method: 'PUT',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(recordatorio),
      });

      const data = await response.json();

      if (!response.ok) {
        throw this.handleErrorResponse(data);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  async deleteRecordatorioPlan(alias: string, idRecordatorioPlan: number): Promise<void> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.DELETE_REMINDER(idRecordatorioPlan)), {
        method: 'DELETE',
        headers: {
          'alias': alias,
        },
      });

      if (!response.ok) {
        throw new Error('Error al eliminar recordatorio');
      }
    } catch (error) {
      throw error;
    }
  }

  async completarRecordatorioPlan(alias: string, idRecordatorioPlan: number): Promise<RecordatorioPlan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.COMPLETE_REMINDER(idRecordatorioPlan)), {
        method: 'PUT',
        headers: {
          'alias': alias,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw this.handleErrorResponse(data);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // ✅ NUEVO: Crear siguiente recordatorio de plan (para repeticiones)
  async crearSiguienteRecordatorioPlan(alias: string, idRecordatorioPlan: number): Promise<RecordatorioPlan> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.CREAR_SIGUIENTE_REMINDER(idRecordatorioPlan)), {
        method: 'POST',
        headers: {
          'alias': alias,
          'Content-Type': 'application/json',
        },
      });

      const data = await response.json();

      if (!response.ok) {
        throw this.handleErrorResponse(data);
      }

      return data;
    } catch (error) {
      throw error;
    }
  }

  // Obtener recordatorios pendientes de planes del usuario
  async getRecordatoriosPendientes(alias: string): Promise<RecordatorioPlan[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.REMINDERS_PENDIENTES), {
        method: 'GET',
        headers: {
          'alias': alias,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener recordatorios pendientes');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Obtener recordatorios cercanos de planes del usuario
  async getRecordatoriosCercanos(alias: string): Promise<RecordatorioPlan[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.REMINDERS_CERCANOS), {
        method: 'GET',
        headers: {
          'alias': alias,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener recordatorios cercanos');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Obtener recordatorios vencidos de planes del usuario
  async getRecordatoriosVencidos(alias: string): Promise<RecordatorioPlan[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.REMINDERS_VENCIDOS), {
        method: 'GET',
        headers: {
          'alias': alias,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener recordatorios vencidos');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // Obtener recordatorios completados de planes del usuario
  async getRecordatoriosCompletados(alias: string): Promise<RecordatorioPlan[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PLANS.REMINDERS_COMPLETADOS), {
        method: 'GET',
        headers: {
          'alias': alias,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener recordatorios completados');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  /**
   * ✅ MEJORADO: Obtener recordatorios de planes para sincronización (próximos 7 días)
   */
  async getRecordatoriosParaSincronizar(alias: string): Promise<RecordatorioPlan[]> {
    try {
      // ✅ Simplificado: Solo usar pendientes sin filtros adicionales
      const response = await fetch(
        getFullUrl(API_CONFIG.ENDPOINTS.PLANS.REMINDERS_PENDIENTES),
        {
          method: 'GET',
          headers: {
            'alias': alias,
            'Content-Type': 'application/json',
          },
        }
      );

      if (!response.ok) {
        console.warn('⚠️ No se pudieron obtener recordatorios de planes');
        return []; // ✅ Retornar vacío en lugar de lanzar error
      }

      const recordatorios: RecordatorioPlan[] = await response.json();
      
      // ✅ Filtrar solo próximos 7 días en cliente
      const ahora = new Date();
      const en7Dias = new Date();
      en7Dias.setDate(en7Dias.getDate() + 7);
      
      return recordatorios.filter(r => {
        const fecha = new Date(r.fechaHora);
        return fecha >= ahora && fecha <= en7Dias && !r.esCompletado;
      });
    } catch (error: any) {
      console.error('❌ Error obteniendo recordatorios de planes:', error);
      return []; // ✅ Retornar vacío, NO lanzar error
    }
  }

  // ===== MÉTODOS UTILITARIOS =====

  getRepeticionLabel(repeticion: Repeticion): string {
    const labels: Record<Repeticion, string> = {
      NINGUNO: 'No se repite',
      DIARIO: 'Diariamente',
      SEMANAL: 'Semanalmente',
      MENSUAL: 'Mensualmente',
      ANUAL: 'Anualmente',
    };
    return labels[repeticion] || 'No se repite';
  }

  getTipoIcon(tipo: TipoRecordatorio): string {
    const icons: Record<TipoRecordatorio, string> = {
      COMPRA: '🛒',
      CITA: '📅',
      ADMINISTRATIVO: '📋',
      MEDICAMENTO: '💊',
      LIMPIEZA: '🧹',
      OTRO: '📝',
    };
    return icons[tipo] || '📝';
  }

  getTipoLabel(tipo: TipoRecordatorio): string {
    const labels: Record<TipoRecordatorio, string> = {
      COMPRA: 'Compra',
      CITA: 'Cita',
      ADMINISTRATIVO: 'Administrativo',
      MEDICAMENTO: 'Medicamento',
      LIMPIEZA: 'Limpieza',
      OTRO: 'Otro',
    };
    return labels[tipo] || 'Otro';
  }

  formatDateForDisplay(isoDate: string): string {
    try {
      const date = new Date(isoDate);
      const opciones: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: '2-digit',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      };
      return date.toLocaleString('es-ES', opciones);
    } catch (error) {
      return isoDate;
    }
  }

  formatDateShort(isoDate: string): string {
    try {
      const date = new Date(isoDate);
      const opciones: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      };
      return date.toLocaleDateString('es-ES', opciones);
    } catch (error) {
      return isoDate;
    }
  }

  // ===== MANEJO DE ERRORES =====

  private handleErrorResponse(data: ErrorResponse): Error {
    const error: any = new Error(data.error || data.mensaje || 'Error desconocido');
    if (data.errores) {
      error.validationErrors = data.errores;
    }
    error.status = data.status;
    return error;
  }
}

export default new PlanService();
