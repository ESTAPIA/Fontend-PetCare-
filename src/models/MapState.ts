// src/models/MapState.ts
/**
 * Tipos de estado para la funcionalidad del mapa
 * Define estados de carga, permisos y errores
 */

import { Coordenadas, Veterinaria } from './Veterinaria';

/**
 * Estados del ciclo de vida del mapa
 */
export type EstadoMapa = 
  | 'idle'        // Estado inicial, sin acción
  | 'loading'     // Cargando datos (ubicación o veterinarias)
  | 'loaded'      // Datos cargados exitosamente
  | 'error';      // Error al cargar datos

/**
 * Estados de permisos de ubicación
 */
export type EstadoPermiso = 
  | 'granted'       // Permiso concedido
  | 'denied'        // Permiso denegado
  | 'undetermined'; // Permiso no solicitado aún

/**
 * Tipos de error en el mapa
 */
export type TipoErrorMapa =
  | 'permission_denied'      // Sin permisos de ubicación
  | 'location_unavailable'   // GPS desactivado o sin señal
  | 'network_error'          // Sin conexión a internet
  | 'api_error'              // Error en Google Places API
  | 'unknown';               // Error desconocido

/**
 * Información de error detallada
 */
export interface ErrorMapa {
  tipo: TipoErrorMapa;
  mensaje: string;
  codigo?: number;           // Código de error de la API
  accion?: string;           // Sugerencia de acción para el usuario
}

/**
 * Estado completo del mapa
 * Utilizado en MapScreen para gestión de estado
 */
export interface EstadoMapaCompleto {
  estado: EstadoMapa;
  permiso: EstadoPermiso;
  ubicacionActual: Coordenadas | null;
  veterinarias: Veterinaria[];
  veterinariaSeleccionada: Veterinaria | null;
  error: ErrorMapa | null;
  cargandoVeterinarias: boolean;
  cargandoUbicacion: boolean;
}

/**
 * Filtros de búsqueda de veterinarias
 */
export interface FiltrosBusqueda {
  soloAbiertas?: boolean;        // Mostrar solo veterinarias abiertas
  calificacionMinima?: number;   // Filtrar por calificación (1-5)
  distanciaMaxima?: number;      // Distancia máxima en km
  conFoto?: boolean;             // Solo con foto
}

/**
 * Configuración del mapa
 */
export interface ConfiguracionMapa {
  zoomInicial: number;           // Nivel de zoom al cargar (0-20)
  radioBusqueda: number;         // Radio de búsqueda en metros
  limiteBusqueda: number;        // Máximo de resultados
  autoRecargar: boolean;         // Recargar al mover mapa
  mostrarTraffico: boolean;      // Mostrar capa de tráfico
  tipoMapa: 'standard' | 'satellite' | 'hybrid'; // Tipo de mapa
}

/**
 * Acción del usuario en el mapa
 * Para tracking y analytics
 */
export type AccionMapa =
  | 'mapa_cargado'
  | 'ubicacion_obtenida'
  | 'veterinaria_seleccionada'
  | 'llamada_telefonica'
  | 'abrir_direcciones'
  | 'agregar_favorito'
  | 'eliminar_favorito'
  | 'busqueda_texto'
  | 'zoom_cambiado'
  | 'mapa_movido';
