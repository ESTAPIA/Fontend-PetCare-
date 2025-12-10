// src/services/chatService.ts
import { API_CONFIG } from './api.config';

export interface Mensaje {
  idMensaje?: number;
  tipo: 'PREGUNTA' | 'RESPUESTA';
  contenido: string;
  fechaCreacion?: string;
}

export interface Conversacion {
  idConversacion: number;
  titulo: string;
  mensajes: Mensaje[];
  fechaCreacion: string;
  fechaActualizacion: string;
}

export interface ChatRequest {
  pregunta: string;
  idConversacion?: number;
}

export interface ChatResponse {
  idConversacion?: number;
  pregunta: string;
  respuesta: string;
  requestId?: string;
}

class ChatService {
  /**
   * Consulta pública (sin token, no guarda en backend)
   */
  async consultaPublica(pregunta: string): Promise<ChatResponse> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHAT.PUBLICO}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ pregunta }),
        }
      );

      if (!response.ok) {
        throw new Error('Error al realizar consulta pública');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Error en consulta pública:', error);
      throw new Error(error.message || 'Error de conexión');
    }
  }

  /**
   * Consulta privada (con token, guarda en backend)
   */
  async consultaPrivada(
    token: string,
    request: ChatRequest
  ): Promise<ChatResponse> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHAT.PRIVADO}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(request),
        }
      );

      if (!response.ok) {
        throw new Error('Error al realizar consulta privada');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Error en consulta privada:', error);
      throw new Error(error.message || 'Error de conexión');
    }
  }

  /**
   * Obtener todas las conversaciones del usuario autenticado
   */
  async obtenerConversaciones(token: string): Promise<Conversacion[]> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHAT.CONVERSACIONES}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener conversaciones');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Error al obtener conversaciones:', error);
      throw new Error(error.message || 'Error de conexión');
    }
  }

  /**
   * Obtener conversación específica por ID
   */
  async obtenerConversacion(
    token: string,
    idConversacion: number
  ): Promise<Conversacion> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHAT.CONVERSACION_BY_ID(
          idConversacion
        )}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error('Error al obtener conversación');
      }

      return await response.json();
    } catch (error: any) {
      console.error('Error al obtener conversación:', error);
      throw new Error(error.message || 'Error de conexión');
    }
  }

  /**
   * Eliminar conversación del usuario autenticado
   */
  async eliminarConversacion(
    token: string,
    idConversacion: number
  ): Promise<void> {
    try {
      const response = await fetch(
        `${API_CONFIG.BASE_URL}${API_CONFIG.ENDPOINTS.CHAT.ELIMINAR_CONVERSACION(
          idConversacion
        )}`,
        {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      if (!response.ok) {
        throw new Error('Error al eliminar conversación');
      }
    } catch (error: any) {
      console.error('Error al eliminar conversación:', error);
      throw new Error(error.message || 'Error de conexión');
    }
  }
}

export default new ChatService();
