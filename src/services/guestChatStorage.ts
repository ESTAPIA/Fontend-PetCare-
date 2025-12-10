// src/services/guestChatStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@petcare_guest_chats';
const MAX_GUEST_CHATS = 3;

export interface GuestMessage {
  tipo: 'PREGUNTA' | 'RESPUESTA';
  contenido: string;
  timestamp: number;
}

export interface GuestChat {
  id: string; // timestamp como ID
  titulo: string; // Primera pregunta truncada
  mensajes: GuestMessage[];
  fechaCreacion: number;
}

class GuestChatStorage {
  /**
   * Obtener todos los chats del invitado
   */
  async getGuestChats(): Promise<GuestChat[]> {
    try {
      const data = await AsyncStorage.getItem(STORAGE_KEY);
      if (!data) return [];
      const chats: GuestChat[] = JSON.parse(data);
      // Ordenar por fecha descendente
      return chats.sort((a, b) => b.fechaCreacion - a.fechaCreacion);
    } catch (error) {
      console.error('Error al cargar chats de invitado:', error);
      return [];
    }
  }

  /**
   * Obtener un chat específico por ID
   */
  async getGuestChat(id: string): Promise<GuestChat | null> {
    try {
      const chats = await this.getGuestChats();
      return chats.find(chat => chat.id === id) || null;
    } catch (error) {
      console.error('Error al cargar chat:', error);
      return null;
    }
  }

  /**
   * Guardar o actualizar un chat de invitado
   */
  async saveGuestChat(chat: GuestChat): Promise<void> {
    try {
      let chats = await this.getGuestChats();
      
      // Buscar si ya existe
      const existingIndex = chats.findIndex(c => c.id === chat.id);
      
      if (existingIndex >= 0) {
        // Actualizar chat existente
        chats[existingIndex] = chat;
      } else {
        // Agregar nuevo chat
        chats.unshift(chat);
        
        // ✅ LÍMITE: Solo mantener los últimos 3 chats
        if (chats.length > MAX_GUEST_CHATS) {
          chats = chats.slice(0, MAX_GUEST_CHATS);
        }
      }
      
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(chats));
    } catch (error) {
      console.error('Error al guardar chat de invitado:', error);
      throw new Error('No se pudo guardar el chat localmente');
    }
  }

  /**
   * Eliminar un chat específico
   */
  async deleteGuestChat(id: string): Promise<void> {
    try {
      const chats = await this.getGuestChats();
      const filteredChats = chats.filter(chat => chat.id !== id);
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(filteredChats));
    } catch (error) {
      console.error('Error al eliminar chat:', error);
      throw new Error('No se pudo eliminar el chat');
    }
  }

  /**
   * Verificar si se alcanzó el límite de chats
   */
  async hasReachedLimit(): Promise<boolean> {
    try {
      const chats = await this.getGuestChats();
      return chats.length >= MAX_GUEST_CHATS;
    } catch (error) {
      return false;
    }
  }

  /**
   * Limpiar todos los chats de invitado
   */
  async clearAllGuestChats(): Promise<void> {
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Error al limpiar chats:', error);
    }
  }
}

export default new GuestChatStorage();
