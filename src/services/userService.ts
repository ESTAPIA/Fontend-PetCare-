import { API_CONFIG, getFullUrl } from './api.config';

interface UpdateProfileResponse {
  id: number;
  email: string;
  alias: string;
  fotoPerfil: string | null;
  fechaRegistro: string;
  activo: boolean;
  nuevoToken?: string; // Token nuevo si se cambió el alias
}

interface UserProfileResponse {
  id: number;
  email: string;
  alias: string;
  fotoPerfil: string | null;
  fechaRegistro: string;
  activo: boolean;
}

// ✅ NUEVO: Interface para cambiar contraseña
interface ChangePasswordRequest {
  contrasenaActual: string;
  contrasenaNueva: string;
  contrasenaConfirmacion: string;
}

class UserService {
  async updateProfile(
    token: string, 
    data: { email?: string; alias?: string }
  ): Promise<UpdateProfileResponse> {
    try {
      const response = await fetch(`${API_CONFIG.BASE_URL}/api/usuario/perfil`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Error al actualizar perfil');
      }

      const result: UpdateProfileResponse = await response.json();
      return result;
    } catch (error) {
      throw error;
    }
  }

  async updateProfilePhoto(token: string, photoUri: string): Promise<string> {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: photoUri,
        type: 'image/jpeg',
        name: 'profile.jpg',
      } as any);

      const response = await fetch(`${API_CONFIG.BASE_URL}/api/usuario/perfil/foto`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Error al subir foto');
      }

      const result = await response.json();
      return result.fotoPerfil;
    } catch (error) {
      throw error;
    }
  }

  async getProfile(token: string): Promise<UserProfileResponse> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.USER.PROFILE), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Error al obtener perfil');
      }

      const result: UserProfileResponse = await response.json();
      return result;
    } catch (error) {
      throw error;
    }
  }

  // ✅ NUEVO: Método para cambiar contraseña
  async changePassword(token: string, data: ChangePasswordRequest): Promise<void> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.USER.CHANGE_PASSWORD), {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(data),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Error al cambiar contraseña');
      }

      // El backend devuelve un mensaje de éxito como texto
      await response.text();
    } catch (error) {
      throw error;
    }
  }
}

export default new UserService();
