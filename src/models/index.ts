// src/models/index.ts
/**
 * Barrel export para todos los modelos del mapa
 * Permite importar todos los tipos desde un solo lugar
 */

// Modelos de Veterinaria
export type {
  Coordenadas,
  Horario,
  Review,
  Veterinaria,
  FavoritoVeterinaria,
  RegionMapa,
  MarcadorMapa,
  PlaceResult,
  PlaceDetailsResult,
  BusquedaVeterinariaParams,
  AutocompleteSuggestion,
} from './Veterinaria';

// Estados del Mapa
export type {
  EstadoMapa,
  EstadoPermiso,
  TipoErrorMapa,
  ErrorMapa,
  EstadoMapaCompleto,
  FiltrosBusqueda,
  ConfiguracionMapa,
  AccionMapa,
} from './MapState';