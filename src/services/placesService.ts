import { API_CONFIG } from './api.config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { Veterinaria, PlaceResult, PlaceDetailsResult, Review } from '../models';

interface NearbySearchResponse {
  results: PlaceResult[];
  status: string;
  error_message?: string;
}

interface TextSearchResponse {
  results: PlaceResult[];
  status: string;
  error_message?: string;
}

interface GeocodeResponse {
  results: Array<{
    geometry: {
      location: {
        lat: number;
        lng: number;
      };
    };
    formatted_address: string;
  }>;
  status: string;
}

/**
 * Respuesta de Google Places Autocomplete API
 * @private - Solo para uso interno de placesService
 */
interface AutocompleteResponse {
  predictions: Array<{
    description: string;
    place_id: string;
    structured_formatting: {
      main_text: string;
      secondary_text: string;
      main_text_matched_substrings?: Array<{
        offset: number;
        length: number;
      }>;
    };
    types: string[];
    distance_meters?: number;
  }>;
  status: string;
  error_message?: string;
}

/**
 * Interfaz para almacenar búsquedas en caché
 * Heurística de Nielsen #1 (Visibilidad del estado): El sistema recuerda búsquedas previas
 * para mejorar tiempos de respuesta y reducir llamadas a API
 */
interface CachedSearch {
  key: string;
  data: Veterinaria[];
  timestamp: number;
  latitude: number;
  longitude: number;
  radius: number;
}

class PlacesService {
  private readonly apiKey = API_CONFIG.GOOGLE_MAPS_API_KEY;
  private readonly baseUrl = API_CONFIG.GOOGLE_PLACES_BASE_URL;
  private readonly geocodingUrl = API_CONFIG.GOOGLE_GEOCODING_BASE_URL;
  
  // Constantes para caché (Heurística #1: Visibilidad del estado)
  private readonly CACHE_KEY_PREFIX = 'veterinarias_cache_';
  private readonly CACHE_DURATION_MS = 30 * 60 * 1000; // 30 minutos
  private readonly CACHE_DISTANCE_THRESHOLD = 500; // 500 metros para considerar "misma ubicación"

  /**
   * Obtiene búsqueda desde caché si existe y es válida
   * @private
   * Heurística #6 (Flexibilidad y eficiencia): Reutiliza datos recientes para mejorar rendimiento
   */
  private async getCachedSearch(
    latitude: number,
    longitude: number,
    radius: number
  ): Promise<Veterinaria[] | null> {
    try {
      const cacheKey = this.generateCacheKey(latitude, longitude, radius);
      const cachedData = await AsyncStorage.getItem(cacheKey);
      
      if (!cachedData) {
        console.log('📦 Caché: No hay datos previos');
        return null;
      }

      const cached: CachedSearch = JSON.parse(cachedData);
      const now = Date.now();
      const age = now - cached.timestamp;

      // Verificar si el caché expiró
      if (age > this.CACHE_DURATION_MS) {
        console.log(`📦 Caché: Expirado (${Math.round(age / 60000)} minutos)`);
        await AsyncStorage.removeItem(cacheKey);
        return null;
      }

      // Verificar si la ubicación es similar (dentro del umbral)
      const distance = this.calculateDistance(
        latitude,
        longitude,
        cached.latitude,
        cached.longitude
      ) * 1000; // Convertir a metros

      if (distance > this.CACHE_DISTANCE_THRESHOLD) {
        console.log(`📦 Caché: Ubicación diferente (${Math.round(distance)}m de distancia)`);
        return null;
      }

      console.log(`✅ Caché: Encontrado (${cached.data.length} veterinarias, ${Math.round(age / 1000)}s antigüedad)`);
      return cached.data;
    } catch (error) {
      console.error('❌ Error leyendo caché:', error);
      return null;
    }
  }

  /**
   * Guarda búsqueda en caché
   * @private
   * Heurística #1 (Visibilidad): Permite feedback inmediato en búsquedas repetidas
   */
  private async saveCachedSearch(
    latitude: number,
    longitude: number,
    radius: number,
    data: Veterinaria[]
  ): Promise<void> {
    try {
      const cacheKey = this.generateCacheKey(latitude, longitude, radius);
      const cached: CachedSearch = {
        key: cacheKey,
        data,
        timestamp: Date.now(),
        latitude,
        longitude,
        radius,
      };

      await AsyncStorage.setItem(cacheKey, JSON.stringify(cached));
      console.log(`💾 Caché: Guardado (${data.length} veterinarias, válido por 30 min)`);
    } catch (error) {
      console.error('❌ Error guardando en caché:', error);
      // No lanzamos error, el caché es opcional
    }
  }

  /**
   * Genera clave única para caché
   * @private
   */
  private generateCacheKey(latitude: number, longitude: number, radius: number): string {
    // Redondear coordenadas a 3 decimales (~111m de precisión)
    const lat = latitude.toFixed(3);
    const lng = longitude.toFixed(3);
    const r = Math.round(radius / 1000); // Radio en km
    return `${this.CACHE_KEY_PREFIX}${lat}_${lng}_${r}km`;
  }

  /**
   * Limpia caché de búsquedas expiradas
   * Heurística #7 (Diseño minimalista): Mantiene solo datos relevantes
   */
  async clearExpiredCache(): Promise<void> {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const cacheKeys = allKeys.filter(key => key.startsWith(this.CACHE_KEY_PREFIX));
      
      let removed = 0;
      const now = Date.now();

      for (const key of cacheKeys) {
        const data = await AsyncStorage.getItem(key);
        if (data) {
          const cached: CachedSearch = JSON.parse(data);
          if (now - cached.timestamp > this.CACHE_DURATION_MS) {
            await AsyncStorage.removeItem(key);
            removed++;
          }
        }
      }

      if (removed > 0) {
        console.log(`🧹 Caché: Limpiados ${removed} registros expirados`);
      }
    } catch (error) {
      console.error('❌ Error limpiando caché:', error);
    }
  }

  /**
   * Busca veterinarias cercanas a una ubicación
   * @param latitude Latitud de la ubicación
   * @param longitude Longitud de la ubicación
   * @param radius Radio de búsqueda en metros (default: 5000 = 5km)
   * @returns Promise con array de veterinarias
   * 
   * Heurísticas aplicadas:
   * - #1 Visibilidad: Usa caché para respuestas inmediatas
   * - #6 Flexibilidad: Optimiza llamadas a API sin sacrificar datos frescos
   * - #8 Ayuda: Logs informativos sobre uso de caché
   */
  async searchNearbyVeterinarias(
    latitude: number,
    longitude: number,
    radius: number = 5000
  ): Promise<Veterinaria[]> {
    try {
      // 1️⃣ Intentar obtener desde caché (Heurística #6: Eficiencia)
      const cachedResults = await this.getCachedSearch(latitude, longitude, radius);
      
      if (cachedResults) {
        console.log('⚡ Usando resultados en caché (respuesta instantánea)');
        return cachedResults;
      }

      // 2️⃣ Si no hay caché válido, hacer llamada a API
      console.log('🌐 Consultando Google Places API...');
      const url = `${this.baseUrl}/nearbysearch/json?location=${latitude},${longitude}&radius=${radius}&type=veterinary_care&key=${this.apiKey}&language=es`;

      const response = await fetch(url);
      const data: NearbySearchResponse = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(data.error_message || 'Error al buscar veterinarias');
      }

      const veterinarias = this.mapPlacesToVeterinarias(data.results, latitude, longitude);

      // 3️⃣ Guardar en caché para futuras búsquedas (Heurística #1: Visibilidad)
      await this.saveCachedSearch(latitude, longitude, radius, veterinarias);

      return veterinarias;
    } catch (error) {
      console.error('Error buscando veterinarias cercanas:', error);
      throw error;
    }
  }

  /**
   * Busca veterinarias por texto (nombre, dirección, zona)
   * @param query Texto de búsqueda
   * @param latitude Latitud opcional para ordenar por cercanía
   * @param longitude Longitud opcional para ordenar por cercanía
   * @returns Promise con array de veterinarias
   */
  async searchByText(
    query: string,
    latitude?: number,
    longitude?: number
  ): Promise<Veterinaria[]> {
    try {
      let url = `${this.baseUrl}/textsearch/json?query=veterinaria ${query}&key=${this.apiKey}&language=es`;

      if (latitude && longitude) {
        url += `&location=${latitude},${longitude}&radius=10000`;
      }

      const response = await fetch(url);
      const data: TextSearchResponse = await response.json();

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        throw new Error(data.error_message || 'Error en la búsqueda');
      }

      let veterinarias = this.mapPlacesToVeterinarias(data.results, latitude, longitude);

      // ⚠️ FILTRAR: Limitar búsqueda a 50km máximo de la ubicación actual
      // Google Places textsearch puede retornar resultados globales, necesitamos filtrar
      if (latitude && longitude && veterinarias.length > 0) {
        const MAX_DISTANCE_KM = 50; // Radio máximo de búsqueda
        const veterinariasFiltradas = veterinarias.filter(vet => {
          const distancia = this.calculateDistance(
            latitude,
            longitude,
            vet.coordenadas.latitude,
            vet.coordenadas.longitude
          );
          return distancia <= MAX_DISTANCE_KM;
        });

        console.log(`🔍 Búsqueda por texto: ${veterinarias.length} resultados totales, ${veterinariasFiltradas.length} dentro de ${MAX_DISTANCE_KM}km`);
        
        veterinarias = veterinariasFiltradas;
      }

      return veterinarias;
    } catch (error) {
      console.error('Error buscando veterinarias por texto:', error);
      throw error;
    }
  }

  /**
   * Obtiene sugerencias de autocompletado de Google Places
   * 
   * Heurísticas de Nielsen aplicadas:
   * #1 Visibilidad del estado: Retorna array vacío si no hay sugerencias (no bloquea la app)
   * #6 Reconocimiento vs Recuerdo: Ayuda al usuario a descubrir ubicaciones sin recordar nombres exactos
   * #7 Diseño minimalista: Máximo 4 sugerencias para evitar scroll
   * #8 Ayuda y documentación: Mensajes de error claros en consola
   * 
   * @param query - Texto de búsqueda (mínimo 2 caracteres)
   * @param location - Coordenadas opcionales para bias de búsqueda (prioriza resultados cercanos)
   * @param radius - Radio de bias en metros (default: 5000 = 5km)
   * @returns Promise con array de sugerencias (máximo 4)
   * 
   * @example
   * ```typescript
   * const sugerencias = await placesService.getAutocompleteSuggestions(
   *   'Av. Ama',
   *   { latitude: -0.1807, longitude: -78.4678 }, // Quito, Ecuador
   *   10000
   * );
   * // Retorna: [
   * //   {
   * //     placeId: 'ChIJ...',
   * //     description: 'Av. Amazonas, Quito, Ecuador',
   * //     mainText: 'Av. Amazonas',
   * //     secondaryText: 'Quito, Ecuador',
   * //     types: ['route', 'geocode']
   * //   },
   * //   ...
   * // ]
   * ```
   */
  async getAutocompleteSuggestions(
    query: string,
    location?: { latitude: number; longitude: number },
    radius: number = 5000
  ): Promise<import('../models').AutocompleteSuggestion[]> {
    // 1. VALIDACIONES (Heurística #5: Prevención de errores)
    const trimmedQuery = query.trim();
    
    if (trimmedQuery.length < 2) {
      console.log('⚠️ Query demasiado corto para autocomplete:', trimmedQuery);
      return [];
    }

    if (!this.apiKey) {
      console.error('❌ API Key no configurada');
      return [];
    }

    // 2. CONSTRUCCIÓN DE URL
    const params = new URLSearchParams({
      input: trimmedQuery,
      key: this.apiKey,
      types: 'geocode|establishment', // Direcciones y establecimientos
      language: 'es', // Español (Heurística #2: Relación con el mundo real)
      components: 'country:ec', // Restringir a Ecuador
    });

    // Agregar bias de ubicación si está disponible (mejora relevancia)
    if (location) {
      params.append('location', `${location.latitude},${location.longitude}`);
      params.append('radius', radius.toString());
    }

    const url = `${this.baseUrl}/autocomplete/json?${params.toString()}`;

    try {
      console.log('🔍 Buscando sugerencias para:', trimmedQuery);
      
      // 3. FETCH REQUEST
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data: AutocompleteResponse = await response.json();

      // 4. VERIFICAR STATUS DE GOOGLE API
      if (data.status === 'ZERO_RESULTS') {
        console.log('ℹ️ No hay sugerencias para:', trimmedQuery);
        return [];
      }

      if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
        console.error('❌ Error API Autocomplete:', data.status, data.error_message);
        // Heurística #1: No bloquear app, retornar vacío
        return [];
      }

      // 5. MAPEAR Y LIMITAR RESULTADOS (Heurística #7: Minimalismo)
      const sugerencias: import('../models').AutocompleteSuggestion[] = data.predictions
        .slice(0, 4) // Máximo 4 sugerencias (evita scroll)
        .map((prediction) => ({
          placeId: prediction.place_id,
          description: prediction.description,
          mainText: prediction.structured_formatting.main_text,
          secondaryText: prediction.structured_formatting.secondary_text,
          types: prediction.types,
          distanceMeters: prediction.distance_meters,
        }));

      console.log(`✅ ${sugerencias.length} sugerencias encontradas`);
      return sugerencias;
      
    } catch (error) {
      console.error('❌ Error obteniendo sugerencias de autocomplete:', error);
      
      // Heurística #1 (Visibilidad): No bloquear app por error de red
      // Retornar array vacío en lugar de throw
      return [];
    }
  }

  /**
   * Obtiene detalles completos de una veterinaria
   * @param placeId ID del lugar de Google
   * @returns Promise con veterinaria completa
   */
  async getPlaceDetails(placeId: string): Promise<Veterinaria> {
    try {
      const url = `${this.baseUrl}/details/json?place_id=${placeId}&fields=name,formatted_address,formatted_phone_number,geometry,rating,user_ratings_total,opening_hours,website,photos,reviews&key=${this.apiKey}&language=es`;

      const response = await fetch(url);
      const data: PlaceDetailsResult = await response.json();

      if (!data.result) {
        throw new Error('No se encontró la veterinaria');
      }

      // ✅ FIX CRÍTICO: Pasar placeId como parámetro (data.result no lo incluye)
      const veterinaria = this.mapPlaceToVeterinaria(data.result, placeId);
      
      // Verificación final: asegurar que el ID se preserve correctamente
      if (!veterinaria.id || veterinaria.id !== placeId) {
        console.warn('⚠️ ID inconsistente detectado, forzando placeId original');
        veterinaria.id = placeId;
      }
      
      return veterinaria;
    } catch (error) {
      console.error('Error obteniendo detalles de veterinaria:', error);
      throw error;
    }
  }

  /**
   * Convierte una dirección en coordenadas (geocoding)
   * @param address Dirección a geocodificar
   * @returns Promise con coordenadas
   */
  async geocodeAddress(address: string): Promise<{
    latitude: number;
    longitude: number;
    formattedAddress: string;
  }> {
    try {
      const url = `${this.geocodingUrl}/json?address=${encodeURIComponent(
        address
      )}&key=${this.apiKey}&language=es`;

      const response = await fetch(url);
      const data: GeocodeResponse = await response.json();

      if (data.status !== 'OK' || !data.results.length) {
        throw new Error('No se pudo encontrar la dirección');
      }

      const result = data.results[0];
      return {
        latitude: result.geometry.location.lat,
        longitude: result.geometry.location.lng,
        formattedAddress: result.formatted_address,
      };
    } catch (error) {
      console.error('Error geocodificando dirección:', error);
      throw error;
    }
  }

  /**
   * Obtiene la URL de una foto de Google Places
   * @param photoReference Referencia de la foto
   * @param maxWidth Ancho máximo (default: 400)
   * @returns URL de la foto
   */
  getPhotoUrl(photoReference: string, maxWidth: number = 400): string {
    return `${this.baseUrl}/photo?maxwidth=${maxWidth}&photo_reference=${photoReference}&key=${this.apiKey}`;
  }

  /**
   * Mapea resultados de Places API a objetos Veterinaria
   */
  private mapPlacesToVeterinarias(
    places: PlaceResult[],
    userLat?: number,
    userLng?: number
  ): Veterinaria[] {
    return places.map((place) => {
      const vet: Veterinaria = {
        id: place.place_id,
        nombre: place.name,
        direccion: place.vicinity,
        coordenadas: {
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
        },
        calificacion: place.rating,
        totalResenas: place.user_ratings_total,
        estaAbierto: place.opening_hours?.open_now,
      };

      // Calcular distancia si tenemos ubicación del usuario
      if (userLat && userLng) {
        vet.distancia = this.calculateDistance(
          userLat,
          userLng,
          vet.coordenadas.latitude,
          vet.coordenadas.longitude
        );
      }

      // Agregar foto si está disponible
      if (place.photos && place.photos.length > 0) {
        vet.foto = this.getPhotoUrl(place.photos[0].photo_reference);
      }

      return vet;
    });
  }

  /**
   * Mapea un resultado detallado de Places API a Veterinaria
   * @param place - Objeto con detalles del lugar desde Google Places API
   * @param placeId - ID del lugar (requerido, ya que data.result no lo incluye)
   */
  private mapPlaceToVeterinaria(
    place: PlaceResult & {
      formatted_phone_number?: string;
      formatted_address?: string;
      website?: string;
      opening_hours?: {
        open_now?: boolean;
        weekday_text?: string[];
      };
      reviews?: Array<{
        author_name: string;
        rating: number;
        text: string;
        relative_time_description: string;
        time: number;
        profile_photo_url?: string;
      }>;
    },
    placeId: string
  ): Veterinaria {
    // ✅ VALIDACIÓN CRÍTICA: Verificar que placeId es válido
    if (!placeId || typeof placeId !== 'string' || placeId.trim() === '') {
      console.error('🚨 ERROR CRÍTICO: placeId es inválido en mapPlaceToVeterinaria');
      console.error('  placeId recibido:', placeId);
      console.error('  Tipo:', typeof placeId);
      throw new Error('placeId es requerido para crear una Veterinaria');
    }
    
    const vet: Veterinaria = {
      id: placeId,  // ✅ CRÍTICO: Usar parámetro placeId, NO place.place_id
      nombre: place.name,
      direccion: place.formatted_address || place.vicinity,
      telefono: place.formatted_phone_number,
      sitioWeb: place.website,
      coordenadas: {
        latitude: place.geometry.location.lat,
        longitude: place.geometry.location.lng,
      },
      calificacion: place.rating,
      totalResenas: place.user_ratings_total,
      estaAbierto: place.opening_hours?.open_now,
      horarios: place.opening_hours?.weekday_text,
    };

    if (place.photos && place.photos.length > 0) {
      vet.foto = this.getPhotoUrl(place.photos[0].photo_reference);
    }
    
    // Procesar reviews (máximo 3)
    if (place.reviews && place.reviews.length > 0) {
      try {
        vet.reviews = place.reviews.slice(0, 3).map((review) => ({
          authorName: review.author_name,
          rating: review.rating,
          text: review.text,
          relativeTimeDescription: review.relative_time_description,
          time: review.time,
          profilePhotoUrl: review.profile_photo_url,
        }));
        
        console.log(`✅ ${vet.reviews.length} reseñas procesadas para ${vet.nombre}`);
      } catch (error) {
        console.warn('⚠️ Error procesando reviews:', error);
        // Continuar sin reviews en caso de error
      }
    }
    
    // Log de verificación
    console.log(`✅ Veterinaria mapeada con ID: ${placeId}`);

    return vet;
  }

  /**
   * Calcula distancia entre dos puntos (Haversine)
   */
  private calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371;
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c * 10) / 10; // Redondear a 1 decimal
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

export default new PlacesService();