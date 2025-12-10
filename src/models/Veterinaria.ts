// src/models/Veterinaria.ts
/**
 * Modelos de datos para veterinarias y ubicaciones
 * Centraliza las interfaces utilizadas en MapScreen y servicios relacionados
 */

/**
 * Coordenadas geográficas
 */
export interface Coordenadas {
  latitude: number;
  longitude: number;
}

/**
 * Horario de apertura/cierre
 */
export interface Horario {
  dia: string;         // Ej: "Lunes", "Martes", etc.
  horario: string;     // Ej: "9:00 AM - 6:00 PM"
}

/**
 * Reseña de usuario de Google Places
 * Obtenida del endpoint /details con field=reviews
 * 
 * Heurísticas de Nielsen aplicadas:
 * #1 (Visibilidad): Muestra opiniones reales de usuarios
 * #2 (Mundo Real): Social proof aumenta confianza
 * 
 * @example
 * {
 *   authorName: 'María López',
 *   rating: 5,
 *   text: 'Excelente atención veterinaria...',
 *   relativeTimeDescription: 'hace 2 semanas',
 *   time: 1700000000,
 *   profilePhotoUrl: 'https://...'
 * }
 */
export interface Review {
  /** Nombre del autor de la reseña */
  authorName: string;
  
  /** Calificación otorgada (1-5 estrellas) */
  rating: number;
  
  /** Texto completo de la reseña */
  text: string;
  
  /** Descripción temporal relativa (ej: "hace 2 semanas") */
  relativeTimeDescription: string;
  
  /** Timestamp Unix de la reseña */
  time: number;
  
  /** URL de la foto de perfil del autor (opcional) */
  profilePhotoUrl?: string;
}

/**
 * Información completa de una veterinaria
 * Basado en respuesta de Google Places API
 */
export interface Veterinaria {
  id: string;                    // place_id de Google Maps
  nombre: string;                // Nombre del establecimiento
  direccion: string;             // Dirección formateada
  telefono?: string;             // Número de contacto
  coordenadas: Coordenadas;      // Ubicación GPS
  distancia?: number;            // Distancia desde usuario (en kilómetros)
  calificacion?: number;         // Rating 0-5 estrellas
  totalResenas?: number;         // Cantidad de reseñas
  horarios?: string[];           // Array de strings con horarios (Ej: ["Lunes: 9:00 AM - 6:00 PM"])
  foto?: string;                 // URL de la foto principal
  estaAbierto?: boolean;         // Estado actual (abierto/cerrado)
  sitioWeb?: string;             // URL del sitio web
  reviews?: Review[];            // Reseñas de usuarios (máximo 3)
}

/**
 * Veterinaria guardada como favorita
 * Versión simplificada para AsyncStorage
 */
export interface FavoritoVeterinaria {
  id: string;
  nombre: string;
  direccion: string;
  telefono?: string;
  coordenadas: Coordenadas;
  calificacion?: number;
  foto?: string;
  fechaAgregado: string;         // ISO string (Ej: "2025-11-18T10:30:00.000Z")
}

/**
 * Región visible del mapa
 * Compatible con react-native-maps
 */
export interface RegionMapa {
  latitude: number;
  longitude: number;
  latitudeDelta: number;         // Zoom vertical
  longitudeDelta: number;        // Zoom horizontal
}

/**
 * Marcador en el mapa
 * Extiende Veterinaria con propiedades visuales
 */
export interface MarcadorMapa extends Veterinaria {
  seleccionado?: boolean;        // Si está actualmente seleccionado
  esFavorito?: boolean;          // Si está en favoritos
}

/**
 * Resultado de búsqueda de lugares
 * Respuesta de Google Places API (estructura interna)
 */
export interface PlaceResult {
  place_id: string;
  name: string;
  vicinity: string;
  geometry: {
    location: {
      lat: number;
      lng: number;
    };
  };
  rating?: number;
  user_ratings_total?: number;
  opening_hours?: {
    open_now?: boolean;
  };
  photos?: Array<{
    photo_reference: string;
    height: number;
    width: number;
  }>;
  formatted_phone_number?: string;
}

/**
 * Detalles completos de un lugar
 * Respuesta de Google Places Details API
 */
export interface PlaceDetailsResult {
  result: PlaceResult & {
    formatted_phone_number?: string;
    website?: string;
    opening_hours?: {
      open_now?: boolean;
      weekday_text?: string[];
    };
  };
}

/**
 * Parámetros de búsqueda de veterinarias
 */
export interface BusquedaVeterinariaParams {
  coordenadas: Coordenadas;
  radio?: number;                // Radio de búsqueda en metros (default: 5000)
  tipo?: string;                 // Tipo de lugar (default: 'veterinary_care')
  palabraClave?: string;         // Keyword adicional para búsqueda
}

/**
 * Sugerencia de autocompletado de Google Places
 * 
 * Heurísticas de Nielsen aplicadas:
 * #6 (Reconocimiento vs Recuerdo): Ayuda al usuario a descubrir ubicaciones sin recordar nombres exactos
 * #2 (Relación con el mundo real): Muestra descripciones familiares y contextuales
 * 
 * @example
 * {
 *   placeId: 'ChIJ...',
 *   description: 'Av. Amazonas, Quito, Ecuador',
 *   mainText: 'Av. Amazonas',
 *   secondaryText: 'Quito, Ecuador',
 *   types: ['route', 'geocode']
 * }
 */
export interface AutocompleteSuggestion {
  /** ID único del lugar en Google Places */
  placeId: string;
  
  /** Descripción completa (ej: "Av. Amazonas, Quito, Ecuador") */
  description: string;
  
  /** Texto principal destacado (ej: "Av. Amazonas") */
  mainText: string;
  
  /** Texto secundario (ej: "Quito, Ecuador") */
  secondaryText: string;
  
  /** Tipos de lugar (ej: ["route", "geocode"]) */
  types: string[];
  
  /** Distancia desde ubicación del usuario (opcional, en metros) */
  distanceMeters?: number;
}