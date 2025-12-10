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

export interface Recordatorio {
  idRecordatorio?: number;
  titulo: string;
  descripcion?: string;
  fechaHora: string; // ISO string
  tipo?: TipoRecordatorio;
  repetir?: Repeticion;
  estado?: 'PENDIENTE' | 'COMPLETADO' | 'VENCIDO';
  // ✅ AGREGAR estos campos que manda el backend
  esPendiente?: boolean;
  esCercano?: boolean;
  esVencido?: boolean;
  esCompletado?: boolean;
  notificacionEnviada?: boolean;
  fechaCompletado?: string;
  notas?: string;
  fechaCreacion?: string;
  tieneRepeticionPendiente?: boolean;
  siguienteFecha?: string;
}


export interface ValidationErrors {
  [field: string]: string;
}

export interface ErrorResponse {
  error: string;
  status: number;
  errores?: ValidationErrors;
}

class ReminderService {
  // ===== OBTENER RECORDATORIOS =====
  
  async getPendientes(token: string): Promise<Recordatorio[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.PENDIENTES), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  async getCercanos(token: string): Promise<Recordatorio[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.CERCANOS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  async getVencidos(token: string): Promise<Recordatorio[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.VENCIDOS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  async getCompletados(token: string): Promise<Recordatorio[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.COMPLETADOS), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  // ===== CREAR RECORDATORIO =====
  
  async createRecordatorio(token: string, recordatorio: Recordatorio): Promise<Recordatorio> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.CREATE), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  // ===== ACTUALIZAR RECORDATORIO =====
  
  async updateRecordatorio(token: string, id: number, recordatorio: Recordatorio): Promise<Recordatorio> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.UPDATE(id)), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  // ===== COMPLETAR RECORDATORIO =====
  
  async completarRecordatorio(token: string, id: number): Promise<Recordatorio> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.COMPLETAR(id)), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  // ===== CREAR SIGUIENTE (REPETIR) =====
  
  async crearSiguiente(token: string, id: number): Promise<Recordatorio> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.CREAR_SIGUIENTE(id)), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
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

  // ===== ELIMINAR RECORDATORIO =====
  
  async deleteRecordatorio(token: string, id: number): Promise<void> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.DELETE(id)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al eliminar recordatorio');
      }
    } catch (error) {
      throw error;
    }
  }

  async getParaSincronizar(token: string): Promise<Recordatorio[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.REMINDERS.SINCRONIZAR), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener recordatorios para sincronizar');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  // ===== MÉTODOS UTILITARIOS =====

  /**
   * Obtiene el label legible de una repetición
   */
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

  /**
   * Formatea una fecha ISO para mostrar al usuario
   */
  formatDateForDisplay(isoDate: string): string {
    try {
      const date = new Date(isoDate);
      
      // Formato: "Lun, 15 Ene 2025 a las 09:00"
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

  /**
   * Formatea una fecha ISO en formato corto (sin hora)
   */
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

  /**
   * Obtiene el icono del tipo de recordatorio
   */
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

  /**
   * Obtiene el label legible del tipo
   */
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

  // ===== MANEJO DE ERRORES =====
  
  private handleErrorResponse(data: ErrorResponse): Error {
    const error: any = new Error(data.error || 'Error desconocido');
    
    if (data.errores) {
      error.validationErrors = data.errores;
    }
    
    error.status = data.status;
    return error;
  }
}

export default new ReminderService();
