import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Veterinaria, FavoritoVeterinaria } from '../models';

class FavoritesService {
  /**
   * Genera clave de almacenamiento específica por usuario
   * @param userId ID del usuario autenticado (undefined para invitado)
   * @returns Clave de AsyncStorage o null si es invitado
   */
  private getStorageKey(userId?: number): string | null {
    // ✅ Invitado NO tiene clave (no puede tener favoritos)
    if (userId === undefined || userId === null) {
      return null;
    }
    return `@petcare_favoritos_user_${userId}`;
  }

  /**
   * Agrega una veterinaria a favoritos
   * @param veterinaria Veterinaria a agregar
   * @param userId ID del usuario autenticado (requerido)
   * @returns Promise<void>
   * @throws Error si no hay userId
   */
  async addFavorite(veterinaria: Veterinaria, userId?: number): Promise<void> {
    const key = this.getStorageKey(userId);
    
    // ✅ VALIDACIÓN: Invitado no puede agregar favoritos
    if (!key) {
      throw new Error('GUEST_NO_FAVORITES');
    }
    try {
      const favoritos = await this.getFavorites(userId);

      // Verificar si ya existe
      const existe = favoritos.some((fav) => fav.id === veterinaria.id);
      if (existe) {
        console.log('Veterinaria ya está en favoritos');
        return;
      }

      // Crear objeto favorito
      const nuevoFavorito: FavoritoVeterinaria = {
        id: veterinaria.id,
        nombre: veterinaria.nombre,
        direccion: veterinaria.direccion,
        telefono: veterinaria.telefono,
        coordenadas: veterinaria.coordenadas,
        calificacion: veterinaria.calificacion,
        foto: veterinaria.foto,
        fechaAgregado: new Date().toISOString(),
      };

      // Agregar al inicio del array (más recientes primero)
      favoritos.unshift(nuevoFavorito);

      // Guardar en AsyncStorage
      await AsyncStorage.setItem(key, JSON.stringify(favoritos));
      console.log(`✅ Favorito agregado para usuario ${userId}:`, veterinaria.nombre);
    } catch (error) {
      console.error('Error agregando favorito:', error);
      throw error;
    }
  }

  /**
   * Elimina una veterinaria de favoritos
   * @param veterinariaId ID de la veterinaria a eliminar
   * @param userId ID del usuario autenticado (requerido)
   * @returns Promise<void>
   * @throws Error si no hay userId
   */
  async removeFavorite(veterinariaId: string, userId?: number): Promise<void> {
    const key = this.getStorageKey(userId);
    
    // ✅ VALIDACIÓN: Invitado no puede eliminar favoritos
    if (!key) {
      throw new Error('GUEST_NO_FAVORITES');
    }

    try {
      const favoritos = await this.getFavorites(userId);
      const filtrados = favoritos.filter((fav) => fav.id !== veterinariaId);

      await AsyncStorage.setItem(key, JSON.stringify(filtrados));
      console.log(`🗑️ Favorito eliminado para usuario ${userId}`);
    } catch (error) {
      console.error('Error eliminando favorito:', error);
      throw error;
    }
  }

  /**
   * Obtiene todos los favoritos del usuario
   * @param userId ID del usuario autenticado
   * @returns Promise con array de favoritos (vacío si es invitado)
   */
  async getFavorites(userId?: number): Promise<FavoritoVeterinaria[]> {
    const key = this.getStorageKey(userId);
    
    // ✅ Invitado siempre retorna array vacío
    if (!key) {
      console.log('👤 Invitado: no tiene favoritos');
      return [];
    }

    try {
      const data = await AsyncStorage.getItem(key);
      if (!data) {
        return [];
      }

      const favoritos: FavoritoVeterinaria[] = JSON.parse(data);
      console.log(`📂 Cargados ${favoritos.length} favoritos para usuario ${userId}`);
      return favoritos;
    } catch (error) {
      console.error('Error obteniendo favoritos:', error);
      return [];
    }
  }

  /**
   * Verifica si una veterinaria está en favoritos
   * @param veterinariaId ID de la veterinaria
   * @param userId ID del usuario autenticado
   * @returns Promise<boolean> (siempre false para invitado)
   */
  async isFavorite(veterinariaId: string, userId?: number): Promise<boolean> {
    const key = this.getStorageKey(userId);
    
    // ✅ Invitado nunca tiene favoritos
    if (!key) {
      return false;
    }

    try {
      const favoritos = await this.getFavorites(userId);
      return favoritos.some((fav) => fav.id === veterinariaId);
    } catch (error) {
      console.error('Error verificando favorito:', error);
      return false;
    }
  }

  /**
   * Toggle: agrega o elimina de favoritos
   * @param veterinaria Veterinaria a togglear
   * @param userId ID del usuario autenticado (requerido)
   * @returns Promise<boolean> true si se agregó, false si se eliminó
   * @throws Error si no hay userId
   */
  async toggleFavorite(veterinaria: Veterinaria, userId?: number): Promise<boolean> {
    const key = this.getStorageKey(userId);
    
    // ✅ VALIDACIÓN: Invitado no puede alternar favoritos
    if (!key) {
      throw new Error('GUEST_NO_FAVORITES');
    }

    try {
      const esFavorito = await this.isFavorite(veterinaria.id, userId);

      if (esFavorito) {
        await this.removeFavorite(veterinaria.id, userId);
        return false;
      } else {
        await this.addFavorite(veterinaria, userId);
        return true;
      }
    } catch (error) {
      console.error('Error toggling favorito:', error);
      throw error;
    }
  }

  /**
   * Elimina todos los favoritos del usuario
   * @param userId ID del usuario autenticado (requerido)
   * @returns Promise<void>
   * @throws Error si no hay userId
   */
  async clearAllFavorites(userId?: number): Promise<void> {
    const key = this.getStorageKey(userId);
    
    // ✅ VALIDACIÓN: Invitado no tiene favoritos para limpiar
    if (!key) {
      throw new Error('GUEST_NO_FAVORITES');
    }

    try {
      await AsyncStorage.removeItem(key);
      console.log(`🗑️ Favoritos limpiados para usuario ${userId}`);
    } catch (error) {
      console.error('Error limpiando favoritos:', error);
      throw error;
    }
  }

  /**
   * Obtiene el conteo de favoritos del usuario
   * @param userId ID del usuario autenticado
   * @returns Promise<number> (0 si es invitado)
   */
  async getFavoritesCount(userId?: number): Promise<number> {
    try {
      const favoritos = await this.getFavorites(userId);
      return favoritos.length;
    } catch (error) {
      console.error('Error obteniendo conteo de favoritos:', error);
      return 0;
    }
  }
}

export default new FavoritesService();