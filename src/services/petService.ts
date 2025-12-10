import { API_CONFIG, getFullUrl } from './api.config';

export interface Pet {
  idMascota?: number;
  nombre: string;
  especie: string;
  especiePersonalizada?: boolean; // true = no está en catálogo, false = sí está
  raza?: string;
  razaPersonalizada?: boolean; // true = no está en catálogo, false = sí está
  fechaNacimiento?: string;
  genero?: string;
  peso?: number;
  color?: string;
  fotoUrl?: string;
  activo?: boolean;
  fechaRegistro?: string;
  nombreUsuario?: string;
}

export interface ValidationErrors {
  [field: string]: string;
}

export interface ErrorResponse {
  error: string;
  status: number;
  errores?: ValidationErrors;
}

class PetService {
  async getPets(token: string): Promise<Pet[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PETS.LIST), {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al obtener mascotas');
      }

      return await response.json();
    } catch (error) {
      throw error;
    }
  }

  async createPet(token: string, pet: Pet, imageUri?: string): Promise<Pet> {
    try {
      // Si hay imagen, usar endpoint multipart
      if (imageUri) {
        return await this.createPetWithImage(token, pet, imageUri);
      }

      // Sin imagen, usar endpoint JSON (más rápido)
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PETS.CREATE), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pet),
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

  private async createPetWithImage(token: string, pet: Pet, imageUri: string): Promise<Pet> {
    try {
      const formData = new FormData();
      formData.append('mascota', JSON.stringify(pet));
      formData.append('imagen', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'pet.jpg',
      } as any);

      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PETS.CREATE_WITH_IMAGE), {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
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

  async updatePet(token: string, id: number, pet: Pet, imageUri?: string): Promise<Pet> {
    try {
      // Si hay imagen, usar endpoint multipart
      if (imageUri) {
        return await this.updatePetWithImage(token, id, pet, imageUri);
      }

      // Sin imagen, usar endpoint JSON (más rápido)
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PETS.UPDATE(id)), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(pet),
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

  private async updatePetWithImage(token: string, id: number, pet: Pet, imageUri: string): Promise<Pet> {
    try {
      const formData = new FormData();
      formData.append('mascota', JSON.stringify(pet));
      formData.append('imagen', {
        uri: imageUri,
        type: 'image/jpeg',
        name: 'pet.jpg',
      } as any);

      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PETS.UPDATE_WITH_IMAGE(id)), {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
        body: formData,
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

  /**
   * Maneja la respuesta de error del backend y crea un error con información estructurada
   */
  private handleErrorResponse(data: ErrorResponse): Error {
    const error: any = new Error(data.error || 'Error desconocido');
    
    // Si tiene errores de validación por campo, agregarlos al error
    if (data.errores) {
      error.validationErrors = data.errores;
    }
    
    error.status = data.status;
    return error;
  }

  async deletePet(token: string, id: number): Promise<void> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.PETS.DELETE(id)), {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Error al eliminar mascota');
      }
    } catch (error) {
      throw error;
    }
  }

  async getEspecies(): Promise<any[]> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.CATALOGS.ESPECIES_ALL));
      return await response.json();
    } catch (error) {
      return [];
    }
  }

  async getRazas(especie: string): Promise<any[]> {
    try {
      const url = `${getFullUrl(API_CONFIG.ENDPOINTS.CATALOGS.RAZAS_ALL)}?especie=${encodeURIComponent(especie)}`;
      const response = await fetch(url);
      return await response.json();
    } catch (error) {
      return [];
    }
  }
}

export default new PetService();
