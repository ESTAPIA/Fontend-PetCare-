import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  StyleSheet,
  Platform,
  Modal,
  Text,
  TouchableOpacity,
  Linking,
  AppState,
  AppStateStatus,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../navigation/AppNavigator';
import { useDebounce } from '../hooks/useDebounce';
import locationService from '../services/locationService';
import placesService from '../services/placesService';
import favoritesService from '../services/favoritesService';
import {
  VeterinariaMarker,
  VeterinariaCard,
  VeterinariaDetailModal,
  SearchBar,
} from '../components/map';
import { MapSkeletonLoader } from '../components/map/MapSkeletonLoader';
import { SearchBarSkeleton } from '../components/map/SearchBarSkeleton';
import { ErrorMapState } from '../components/map/ErrorMapState';
import { NoResultsState } from '../components/map/NoResultsState';
import type {
  Veterinaria,
  Coordenadas,
  EstadoMapa,
  EstadoPermiso,
  ErrorMapa,
  RegionMapa,
  FavoritoVeterinaria,
  AutocompleteSuggestion,
} from '../models';

export const MapScreen = () => {
  const { colors, theme, activeTheme } = useTheme();
  const { isAuthenticated, userInfo } = useAuth(); // ✅ Obtener estado de autenticación
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const mapRef = useRef<MapView>(null);

  // ==================== ESTADOS ====================
  
  // Estado principal del mapa
  const [estadoMapa, setEstadoMapa] = useState<EstadoMapa>('idle');
  
  // Datos del mapa
  const [veterinarias, setVeterinarias] = useState<Veterinaria[]>([]);
  const [ubicacionActual, setUbicacionActual] = useState<Coordenadas | null>(null);
  const [veterinariaSeleccionada, setVeterinariaSeleccionada] = useState<Veterinaria | null>(null);
  
  // Permisos y errores
  const [permisoUbicacion, setPermisoUbicacion] = useState<EstadoPermiso>('undetermined');
  const [errorMapa, setErrorMapa] = useState<ErrorMapa | null>(null);
  
  // Favoritos
  const [favoritosIds, setFavoritosIds] = useState<string[]>([]);
  const [favoritosCompletos, setFavoritosCompletos] = useState<FavoritoVeterinaria[]>([]);
  const [modalFavoritosVisible, setModalFavoritosVisible] = useState(false);
  
  // Estado del modal de detalles
  const [modalDetallesVisible, setModalDetallesVisible] = useState(false);
  
  // Estados de búsqueda por texto
  const [busquedaTexto, setBusquedaTexto] = useState('');
  const [buscandoTexto, setBuscandoTexto] = useState(false);
  
  // Estados de autocompletado (Heurística #1: Visibilidad del estado)
  const [sugerencias, setSugerencias] = useState<AutocompleteSuggestion[]>([]);
  const [buscandoSugerencias, setBuscandoSugerencias] = useState(false);
  
  // Estado para detectar interacción activa (evita cierre accidental de card)
  const [usuarioInteractuando, setUsuarioInteractuando] = useState(false);
  
  // Región del mapa
  const [regionMapa, setRegionMapa] = useState<RegionMapa | null>(null);
  
  // Última ubicación de búsqueda (para evitar búsquedas duplicadas)
  const [ultimaBusqueda, setUltimaBusqueda] = useState<Coordenadas | null>(null);
  
  // Ref para debounce de búsqueda al mover mapa
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ==================== EFFECT: PERMISOS Y UBICACIÓN ====================
  
  useEffect(() => {
    inicializarMapa();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ==================== EFFECT: APP STATE (Re-verificar permisos) ====================
  
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    
    return () => {
      subscription.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [permisoUbicacion]);

  /**
   * Maneja cambios en el estado de la app (foreground/background)
   * Re-verifica permisos cuando el usuario vuelve de Settings
   */
  const handleAppStateChange = async (nextAppState: AppStateStatus) => {
    // Si la app vuelve al foreground y permisos estaban denegados
    if (nextAppState === 'active' && permisoUbicacion === 'denied') {
      console.log('App volvió al foreground, re-verificando permisos...');
      
      // Re-verificar permisos
      const nuevoEstado = await locationService.checkLocationPermissions();
      setPermisoUbicacion(nuevoEstado);
      
      // Si ahora están concedidos, inicializar mapa
      if (nuevoEstado === 'granted') {
        setErrorMapa(null);
        inicializarMapa();
      }
    }
  };

  /**
   * Inicializa el mapa: solicita permisos y obtiene ubicación
   */
  const inicializarMapa = async () => {
    try {
      setEstadoMapa('loading');
      
      // 1. Verificar permisos actuales
      let permisoEstado = await locationService.checkLocationPermissions();
      
      // 2. Si no está concedido, solicitar
      if (permisoEstado !== 'granted') {
        permisoEstado = await locationService.requestLocationPermissions();
      }
      
      setPermisoUbicacion(permisoEstado);
      
      // 3. Si permiso concedido, obtener ubicación
      if (permisoEstado === 'granted') {
        await obtenerUbicacionActual();
      } else {
        // Permiso denegado - usar ubicación por defecto (Cochabamba, Bolivia)
        console.log('⚠️ Permisos denegados, usando ubicación por defecto');
        const ubicacionPorDefecto: Coordenadas = {
          latitude: -17.3935,
          longitude: -66.1570,
        };
        
        setUbicacionActual(ubicacionPorDefecto);
        
        const region: RegionMapa = {
          latitude: ubicacionPorDefecto.latitude,
          longitude: ubicacionPorDefecto.longitude,
          latitudeDelta: 0.1,
          longitudeDelta: 0.1,
        };
        
        setRegionMapa(region);
        setEstadoMapa('loaded');
        
        if (mapRef.current) {
          mapRef.current.animateToRegion(region, 1000);
        }
        
        // Buscar veterinarias en ubicación por defecto
        await buscarVeterinarias(ubicacionPorDefecto.latitude, ubicacionPorDefecto.longitude, 5000);
        
        // Verificar si es permanente (Android)
        const esPermanente = Platform.OS === 'android' && permisoEstado === 'denied';
        
        setErrorMapa({
          tipo: 'permission_denied',
          mensaje: esPermanente
            ? 'PetCare necesita acceso a tu ubicación para mostrarte veterinarias cercanas. Activa los permisos en Configuración del sistema.'
            : 'Necesitamos tu ubicación para mostrarte veterinarias cercanas. Otorga los permisos para continuar.',
          accion: esPermanente ? 'Ir a Configuración' : 'Reintentar',
        });
      }
    } catch (error) {
      console.error('Error inicializando mapa:', error);
      setEstadoMapa('error');
      setErrorMapa({
        tipo: 'unknown',
        mensaje: 'No pudimos cargar el mapa correctamente. Verifica tu conexión e inténtalo nuevamente.',
        accion: 'Reintentar',
      });
    }
  };

  /**
   * Obtiene la ubicación actual del usuario con estrategia de fallback
   */
  const obtenerUbicacionActual = async (esReintentoRapido: boolean = false) => {
    try {
      console.log('📍 Obteniendo ubicación del usuario...');
      
      // Usar última ubicación conocida en primer intento (más rápido)
      const coordenadas = await locationService.getCurrentLocation(!esReintentoRapido);
      
      console.log(`✅ Ubicación obtenida: ${coordenadas.latitude}, ${coordenadas.longitude}`);
      setUbicacionActual(coordenadas);
      
      // Centrar mapa en ubicación actual
      const region: RegionMapa = {
        latitude: coordenadas.latitude,
        longitude: coordenadas.longitude,
        latitudeDelta: 0.05, // ~5km de zoom
        longitudeDelta: 0.05,
      };
      
      setRegionMapa(region);
      setEstadoMapa('loaded');
      
      // Animar cámara a ubicación actual
      if (mapRef.current) {
        mapRef.current.animateToRegion(region, 1000);
      }
      
      // 🔍 Buscar veterinarias cercanas automáticamente (5km de radio)
      await buscarVeterinarias(coordenadas.latitude, coordenadas.longitude, 5000);
    } catch (error: any) {
      console.error('❌ Error obteniendo ubicación:', error);
      
      // Fallback a ubicación por defecto (Cochabamba) para no bloquear la app
      const ubicacionPorDefecto: Coordenadas = {
        latitude: -17.3935,
        longitude: -66.1570,
      };
      
      console.log('⚠️ Usando ubicación por defecto: Cochabamba, Bolivia');
      setUbicacionActual(ubicacionPorDefecto);
      
      const region: RegionMapa = {
        latitude: ubicacionPorDefecto.latitude,
        longitude: ubicacionPorDefecto.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };
      
      setRegionMapa(region);
      setEstadoMapa('loaded');
      
      if (mapRef.current) {
        mapRef.current.animateToRegion(region, 1000);
      }
      
      // Buscar veterinarias en ubicación por defecto
      await buscarVeterinarias(ubicacionPorDefecto.latitude, ubicacionPorDefecto.longitude, 5000);
      
      // Mensaje de error más específico según el código
      let mensajeError = 'No se pudo obtener tu ubicación. Se muestra el mapa de Cochabamba.';
      let accion = 'Reintentar';
      
      if (error.code === 3) {
        mensajeError = 'El GPS está tardando demasiado. Se muestra el mapa de Cochabamba. Asegúrate de tener buena señal GPS.';
        accion = 'Reintentar';
      } else if (error.code === 2) {
        mensajeError = 'No se pudo acceder al GPS. Se muestra el mapa de Cochabamba. Verifica que el GPS esté activado.';
        accion = 'Ir a Configuración';
      } else if (error.code === 1) {
        mensajeError = 'Permisos de ubicación denegados. Se muestra el mapa de Cochabamba.';
        accion = 'Ir a Configuración';
      }
      
      setErrorMapa({
        tipo: 'location_unavailable',
        mensaje: mensajeError,
        accion: accion,
      });
    }
  };

  // ==================== BÚSQUEDA DE VETERINARIAS ====================
  
  /**
   * Calcula la distancia en kilómetros entre dos puntos geográficos
   * Utiliza la fórmula de Haversine
   */
  const calcularDistancia = (
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number => {
    const R = 6371; // Radio de la Tierra en km
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  /**
   * Busca veterinarias cercanas a una ubicación
   * @param latitude Latitud del centro de búsqueda
   * @param longitude Longitud del centro de búsqueda
   * @param radius Radio de búsqueda en metros (default: 5000 = 5km)
   */
  const buscarVeterinarias = async (
    latitude: number,
    longitude: number,
    radius: number = 5000
  ) => {
    try {
      console.log(`🔍 Buscando veterinarias en radio de ${radius / 1000}km...`);
      setEstadoMapa('loading');
      setErrorMapa(null); // Limpiar errores previos

      const resultados = await placesService.searchNearbyVeterinarias(
        latitude,
        longitude,
        radius
      );

      console.log(`✅ Se encontraron ${resultados.length} veterinarias`);
      setVeterinarias(resultados);
      setEstadoMapa('loaded');
      
      // Registrar última búsqueda
      setUltimaBusqueda({ latitude, longitude });

      // Si no hay resultados, no es error crítico (solo informativo)
      if (resultados.length === 0) {
        console.log('ℹ️ No hay veterinarias en esta zona');
      }
    } catch (error: any) {
      console.error('❌ Error buscando veterinarias:', error);
      setEstadoMapa('error');
      setVeterinarias([]);
      
      // Categorizar error (Heurística #1: Visibilidad del estado)
      if (error.message?.includes('Network') || error.message?.includes('fetch')) {
        // Error de red (Heurística #8: Ayuda clara)
        setErrorMapa({
          tipo: 'network_error',
          mensaje: 'No se pudo conectar con el servicio de mapas. Verifica tu conexión a internet.',
          accion: 'Reintentar',
        });
      } else if (error.message?.includes('API') || error.message?.includes('quota')) {
        // Error de API
        setErrorMapa({
          tipo: 'api_error',
          mensaje: 'El servicio de mapas no está disponible temporalmente. Inténtalo más tarde.',
          accion: 'Reintentar',
        });
      } else {
        // Error desconocido
        setErrorMapa({
          tipo: 'unknown',
          mensaje: 'Ocurrió un error al buscar veterinarias. Por favor, inténtalo de nuevo.',
          accion: 'Reintentar',
        });
      }
    }
  };

  // ==================== EFFECT: CARGAR FAVORITOS ====================
  
  useEffect(() => {
    cargarFavoritos();
  }, []);

  /**
   * Carga los IDs de veterinarias favoritas desde AsyncStorage
   */
  const cargarFavoritos = async () => {
    console.log('\n📂 ========== CARGANDO FAVORITOS (IDs) ==========');
    
    try {
      // ✅ Solo cargar favoritos si el usuario está autenticado
      if (!isAuthenticated || !userInfo) {
        console.log('👤 Invitado: no se cargan favoritos');
        setFavoritosIds([]);
        return;
      }
      
      const userId = userInfo.id;
      console.log('📂 Cargando favoritos para userId:', userId);
      
      if (!userId || typeof userId !== 'number') {
        console.error('🚨 ERROR: userId inválido al cargar favoritos:', userId);
        setFavoritosIds([]);
        return;
      }
      
      const favoritos = await favoritesService.getFavorites(userId);
      console.log('📦 Favoritos obtenidos de AsyncStorage:', {
        cantidad: favoritos.length,
        userId,
        favoritos: favoritos.map(f => ({ id: f.id, idType: typeof f.id, nombre: f.nombre })),
      });
      
      const ids = favoritos.map((fav) => fav.id);
      console.log('🔑 IDs extraídos:', ids);
      
      // 🔍 DIAGNÓSTICO: Verificar duplicados
      const idsUnicos = [...new Set(ids)];
      if (idsUnicos.length !== ids.length) {
        console.error('🚨 DUPLICADOS EN ASYNCSTORAGE!');
        console.error('  IDs con duplicados:', ids);
        console.error('  IDs únicos:', idsUnicos);
      }
      
      setFavoritosIds(ids);
      console.log(`✅ ${ids.length} IDs seteados en estado para usuario ${userId}`);
      console.log('✅ ========== FAVORITOS CARGADOS ==========\n');
    } catch (error) {
      console.error('❌ Error cargando favoritos:', error);
      setFavoritosIds([]);
    }
  };

  /**
   * Carga la lista completa de favoritos (para modal)
   */
  const cargarFavoritosCompletos = async () => {
    console.log('\n📂 ========== CARGANDO FAVORITOS COMPLETOS ==========');
    
    try {
      // ✅ Pasar userId al obtener favoritos
      const userId = userInfo?.id;
      const favoritos = await favoritesService.getFavorites(userId);
      console.log('📦 Favoritos completos obtenidos:', {
        cantidad: favoritos.length,
        favoritos: favoritos.map(f => ({ id: f.id, idType: typeof f.id, nombre: f.nombre })),
      });
      
      setFavoritosCompletos(favoritos);
      
      const ids = favoritos.map((fav) => fav.id);
      console.log('🔑 IDs extraídos:', ids);
      
      // 🔍 DIAGNÓSTICO: Verificar duplicados
      const idsUnicos = [...new Set(ids)];
      if (idsUnicos.length !== ids.length) {
        console.error('🚨 DUPLICADOS EN ASYNCSTORAGE!');
        console.error('  IDs con duplicados:', ids);
        console.error('  IDs únicos:', idsUnicos);
      }
      
      setFavoritosIds(ids);
      console.log('✅ Favoritos completos seteados en estado');
      console.log('✅ ========== FAVORITOS COMPLETOS CARGADOS ==========\n');
    } catch (error) {
      console.error('❌ Error cargando favoritos completos:', error);
    }
  };

  // ==================== AUTOCOMPLETADO DE BÚSQUEDA ====================

  /**
   * Busca sugerencias de autocompletado en Google Places
   * 
   * Heurísticas de Nielsen aplicadas:
   * #1 Visibilidad del estado: Muestra sugerencias mientras el usuario escribe
   * #6 Reconocimiento vs Recuerdo: Ayuda a descubrir ubicaciones sin memorizar
   * #7 Diseño minimalista: Máximo 4 sugerencias para evitar scroll
   * 
   * @param query - Texto de búsqueda (mínimo 2 caracteres)
   */
  const buscarSugerencias = useCallback(async (query: string) => {
    // Validar longitud mínima (Heurística #5: Prevención de errores)
    if (query.trim().length < 2) {
      setSugerencias([]);
      return;
    }

    setBuscandoSugerencias(true);

    try {
      console.log(`🔍 Buscando sugerencias para: "${query}"`);

      const resultados = await placesService.getAutocompleteSuggestions(
        query,
        ubicacionActual || undefined,
        5000 // 5km de radio para bias de búsqueda
      );

      console.log(`📦 Resultados raw del servicio (${resultados.length}):`, resultados);

      // ✅ FILTRADO EXHAUSTIVO DE SUGERENCIAS ANTES DE SETEAR ESTADO
      // Esto previene que datos inválidos lleguen a SearchBar y causen el error
      // "Text strings must be rendered within a <Text> component"
      const sugerenciasValidas = resultados.filter((s, index) => {
        // Log detallado para diagnóstico
        console.log(`🔍 Validando sugerencia [${index}]:`, {
          tipo: typeof s,
          esObjeto: typeof s === 'object' && s !== null,
          placeId: s?.placeId,
          mainText: s?.mainText,
          secondaryText: s?.secondaryText,
          types: s?.types,
        });

        // Validación exhaustiva de estructura
        const esValida = (
          typeof s === 'object' &&
          s !== null &&
          typeof s.placeId === 'string' && s.placeId.trim().length > 0 &&
          typeof s.description === 'string' && s.description.trim().length > 0 &&
          typeof s.mainText === 'string' && s.mainText.trim().length > 0 &&
          typeof s.secondaryText === 'string' && s.secondaryText.trim().length > 0 &&
          Array.isArray(s.types) && s.types.length > 0
        );

        if (!esValida) {
          console.warn(`❌ Sugerencia [${index}] RECHAZADA por datos inválidos:`, s);
        } else {
          console.log(`✅ Sugerencia [${index}] VÁLIDA`);
        }

        return esValida;
      });

      console.log(`✅ ${sugerenciasValidas.length}/${resultados.length} sugerencias válidas`);
      
      // ✅ Solo setear sugerencias que pasaron validación
      setSugerencias(sugerenciasValidas);
    } catch (error) {
      console.error('❌ Error buscando sugerencias:', error);
      setSugerencias([]); // No bloquear la app por error de sugerencias
    } finally {
      setBuscandoSugerencias(false);
    }
  }, [ubicacionActual]); // ✅ Solo depende de ubicacionActual

  /**
   * Maneja la selección de una sugerencia de autocompletado
   * 
   * Heurísticas de Nielsen aplicadas:
   * #3 Control y libertad: Cierra dropdown automáticamente
   * #6 Flexibilidad: Ofrece fallback si getPlaceDetails falla
   * #8 Ayuda: Mensajes de error claros
   * 
   * @param suggestion - Sugerencia seleccionada
   */
  const manejarSeleccionSugerencia = async (suggestion: AutocompleteSuggestion) => {
    console.log('📍 Sugerencia seleccionada:', suggestion.description);

    // Limpiar dropdown y actualizar texto (Heurística #1: Visibilidad)
    setSugerencias([]);
    setBusquedaTexto(suggestion.description);
    setBuscandoTexto(true);

    try {
      let coordenadas: Coordenadas | null = null;

      // Intentar obtener coordenadas desde Place Details
      try {
        console.log('🔍 Obteniendo detalles del lugar...');
        const detalles = await placesService.getPlaceDetails(suggestion.placeId);
        coordenadas = detalles.coordenadas;
        console.log('✅ Coordenadas obtenidas desde Place Details');
      } catch {
        // Fallback: Geocoding por descripción (Heurística #5: Prevención de errores)
        console.warn('⚠️ Error en Place Details, usando geocoding como fallback');
        try {
          const geocodingResult = await placesService.geocodeAddress(suggestion.description);
          coordenadas = {
            latitude: geocodingResult.latitude,
            longitude: geocodingResult.longitude,
          };
          console.log('✅ Coordenadas obtenidas desde Geocoding');
        } catch (geocodingError) {
          console.error('❌ Error en geocoding:', geocodingError);
          throw new Error('No se pudieron obtener las coordenadas del lugar seleccionado');
        }
      }

      if (!coordenadas) {
        throw new Error('No se pudieron obtener coordenadas');
      }

      // Centrar mapa en la ubicación seleccionada (Heurística #6: Flexibilidad)
      const region: RegionMapa = {
        latitude: coordenadas.latitude,
        longitude: coordenadas.longitude,
        latitudeDelta: 0.02, // Zoom más cercano que búsqueda por texto
        longitudeDelta: 0.02,
      };

      if (mapRef.current) {
        mapRef.current.animateToRegion(region, 500);
      }

      setRegionMapa(region);

      // Buscar veterinarias cercanas a la ubicación seleccionada
      console.log('🔍 Buscando veterinarias cercanas...');
      await buscarVeterinarias(coordenadas.latitude, coordenadas.longitude, 5000);
      
      console.log('✅ Búsqueda completada');
    } catch (error) {
      console.error('❌ Error al seleccionar sugerencia:', error);
      
      // Mostrar error al usuario (Heurística #8: Ayuda)
      setErrorMapa({
        tipo: 'unknown',
        mensaje: 'No se pudo centrar en la ubicación seleccionada. Intenta nuevamente.',
        accion: 'Reintentar',
      });
      setEstadoMapa('error');
    } finally {
      setBuscandoTexto(false);
    }
  };

  // Hook de debounce para búsqueda de sugerencias (Heurística #6: Eficiencia)
  const debouncedSearchText = useDebounce(busquedaTexto, 400);

  // Effect para buscar sugerencias con debounce
  useEffect(() => {
    if (debouncedSearchText && debouncedSearchText.trim().length >= 2) {
      buscarSugerencias(debouncedSearchText);
    } else {
      // Limpiar sugerencias si el texto es muy corto
      setSugerencias([]);
    }
  }, [debouncedSearchText, buscarSugerencias]); // ✅ Incluye buscarSugerencias

  // ==================== BÚSQUEDA POR TEXTO ====================
  
  /**
   * Busca veterinarias por texto (nombre, dirección, zona)
   */
  const buscarPorTexto = async (query: string) => {
    if (!query.trim()) return;

    // Limpiar sugerencias al ejecutar búsqueda completa (Heurística #7: Minimalista)
    setSugerencias([]);
    
    setBuscandoTexto(true);
    setBusquedaTexto(query);
    setErrorMapa(null); // Limpiar errores previos

    try {
      console.log(`🔍 Buscando: "${query}"`);

      // Intentar búsqueda de veterinarias por texto
      const resultados = await placesService.searchByText(
        query,
        ubicacionActual?.latitude,
        ubicacionActual?.longitude
      );

      if (resultados.length > 0) {
        console.log(`✅ ${resultados.length} veterinarias encontradas cercanas`);
        setVeterinarias(resultados);
        setEstadoMapa('loaded');

        // Centrar mapa en el primer resultado
        const primera = resultados[0];
        const region: RegionMapa = {
          latitude: primera.coordenadas.latitude,
          longitude: primera.coordenadas.longitude,
          latitudeDelta: 0.05,
          longitudeDelta: 0.05,
        };

        if (mapRef.current) {
          mapRef.current.animateToRegion(region, 500);
        }

        setRegionMapa(region);
        setUltimaBusqueda(primera.coordenadas);
      } else {
        // ⚠️ NO hay veterinarias cercanas (filtradas a 50km)
        // Mostrar NoResultsState en lugar de hacer geocoding automático
        console.log(`⚠️ No se encontraron veterinarias cercanas para "${query}"`);
        setVeterinarias([]);
        setEstadoMapa('loaded'); // ✅ Importante: mantener 'loaded' para mostrar NoResultsState
      }
    } catch (error) {
      console.error('Error en búsqueda por texto:', error);
      
      setErrorMapa({
        tipo: 'unknown',
        mensaje: 'No se pudo realizar la búsqueda. Verifica tu conexión e intenta nuevamente.',
        accion: 'Reintentar',
      });
      setEstadoMapa('error');
    } finally {
      setBuscandoTexto(false);
    }
  };

  /**
   * Limpia la búsqueda por texto y vuelve a ubicación actual
   * Heurística #3: Control y libertad del usuario
   */
  const limpiarBusqueda = async () => {
    setBusquedaTexto('');
    setSugerencias([]); // ✅ Limpiar sugerencias también
    
    if (ubicacionActual) {
      // Volver a ubicación actual
      const region: RegionMapa = {
        latitude: ubicacionActual.latitude,
        longitude: ubicacionActual.longitude,
        latitudeDelta: 0.1,
        longitudeDelta: 0.1,
      };

      if (mapRef.current) {
        mapRef.current.animateToRegion(region, 500);
      }

      setRegionMapa(region);
      await buscarVeterinarias(ubicacionActual.latitude, ubicacionActual.longitude, 5000);
    }
  };

  // ==================== HANDLERS DE UBICACIÓN ====================
  
  /**
   * Re-centra el mapa a la ubicación actual del usuario
   */
  const centrarEnUbicacion = async () => {
    if (!ubicacionActual) {
      // Si no hay ubicación, intentar obtenerla de nuevo con reintento rápido
      await obtenerUbicacionActual(true);
      return;
    }

    // Animar cámara a ubicación actual
    if (mapRef.current) {
      const region: RegionMapa = {
        latitude: ubicacionActual.latitude,
        longitude: ubicacionActual.longitude,
        latitudeDelta: 0.01, // ✅ MEJORADO: 1km (era 0.05 = 5km) - zoom más cercano para ver detalles
        longitudeDelta: 0.01,
      };
      mapRef.current.animateToRegion(region, 800);
    }
  };

  // ==================== HANDLERS DE MARCADORES ====================
  
  /**
   * Maneja tap en marcador de veterinaria
   * Selecciona la veterinaria y muestra la card inferior
   * Obtiene detalles completos (incluyendo teléfono) de Google Places
   */
  const manejarTapMarcador = async (veterinaria: Veterinaria) => {
    console.log(`📍 Marcador seleccionado: ${veterinaria.nombre}`);
    console.log(`   Dirección inicial: "${veterinaria.direccion}"`);
    
    // Mostrar veterinaria inmediatamente (sin teléfono aún)
    setVeterinariaSeleccionada(veterinaria);
    setUsuarioInteractuando(true);
    
    // Centrar mapa en el marcador seleccionado con zoom cercano
    if (mapRef.current) {
      const region: RegionMapa = {
        latitude: veterinaria.coordenadas.latitude,
        longitude: veterinaria.coordenadas.longitude,
        latitudeDelta: 0.008, // ✅ MEJORADO: 800m (era 0.08 = 8km) - zoom cercano para ver marcador claramente
        longitudeDelta: 0.008,
      };
      mapRef.current.animateToRegion(region, 500);
    }
    
    // Obtener detalles completos (teléfono, sitio web, etc.) en segundo plano
    try {
      const veterinariaCompleta = await placesService.getPlaceDetails(veterinaria.id);
      
      console.log(`✅ Detalles completos: "${veterinariaCompleta.direccion}"`);
      
      // Actualizar con datos completos si todavía está seleccionada
      setVeterinariaSeleccionada(prev => {
        if (prev?.id === veterinaria.id) {
          console.log(`🔄 Actualizando detalles de: ${veterinariaCompleta.nombre}`);
          return { ...veterinariaCompleta, distancia: veterinaria.distancia };
        } else {
          console.log(`⏭️ Descartando detalles (veterinaria ya no seleccionada)`);
          return prev;
        }
      });
    } catch (error) {
      console.error('⚠️ Error obteniendo detalles de veterinaria:', error);
      // No hacer nada, mantener datos básicos
    }
  };

  /**
   * Cierra la card de veterinaria seleccionada
   */
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const cerrarCard = () => {
    setVeterinariaSeleccionada(null);
    setUsuarioInteractuando(false);
  };

  /**
   * Abre el modal de detalles completos
   */
  const abrirModalDetalles = () => {
    setModalDetallesVisible(true);
    setUsuarioInteractuando(true);
  };

  /**
   * Cierra el modal de detalles
   */
  const cerrarModalDetalles = () => {
    setModalDetallesVisible(false);
    setUsuarioInteractuando(false);
  };

  // ==================== HANDLERS DE FAVORITOS ====================
  
  /**
   * Toggle favorito de una veterinaria
   */
  const toggleFavorito = async (veterinaria: Veterinaria) => {
    console.log('\n🔄 ========== TOGGLE FAVORITO INICIADO ==========');
    
    // ✅ LOG: Estado de autenticación
    console.log('🔍 Estado de autenticación:', {
      isAuthenticated,
      hasUserInfo: !!userInfo,
      userInfo: userInfo ? {
        id: userInfo.id,
        idType: typeof userInfo.id,
        alias: userInfo.alias,
        email: userInfo.email,
      } : null,
    });
    
    // ✅ VALIDACIÓN: Solo usuarios autenticados pueden agregar favoritos
    if (!isAuthenticated || !userInfo) {
      console.log('❌ Usuario no autenticado, mostrando alerta...');
      Alert.alert(
        '🔒 Inicia sesión',
        'Debes iniciar sesión para agregar veterinarias a favoritos',
        [
          {
            text: 'Cancelar',
            style: 'cancel',
          },
          {
            text: 'Iniciar Sesión',
            onPress: () => navigation.navigate('Iniciar Sesión'),
          },
        ]
      );
      return;
    }
    
    // ✅ VALIDACIÓN CRÍTICA: Verificar que userInfo.id existe
    if (!userInfo.id || typeof userInfo.id !== 'number') {
      console.error('🚨 ERROR CRÍTICO: userInfo.id es inválido!');
      console.error('  userInfo completo:', userInfo);
      console.error('  userInfo.id:', userInfo.id);
      console.error('  Tipo de userInfo.id:', typeof userInfo.id);
      
      Alert.alert(
        '⚠️ Error de sesión',
        'Hubo un problema con tu sesión. Por favor, cierra sesión e inicia sesión nuevamente para continuar.',
        [
          {
            text: 'Ir a Perfil',
            onPress: () => navigation.navigate('Perfil'),
          },
          {
            text: 'Cancelar',
            style: 'cancel',
          },
        ]
      );
      return;
    }
    
    // ✅ VALIDACIÓN CRÍTICA: Verificar que veterinaria.id existe y es válido
    if (!veterinaria.id || typeof veterinaria.id !== 'string' || veterinaria.id.trim() === '') {
      console.error('🚨 ERROR CRÍTICO: veterinaria.id es inválido!');
      console.error('  Veterinaria completa:', veterinaria);
      console.error('  ID recibido:', veterinaria.id);
      console.error('  Tipo de ID:', typeof veterinaria.id);
      
      // Mostrar alerta al usuario (Heurística #8: Ayuda y documentación)
      console.warn('⚠️ No se puede agregar a favoritos: la veterinaria no tiene un ID válido');
      return;
    }
    
    // ✅ Extraer userId (ya validado arriba)
    const userId = userInfo.id;
    
    console.log('📋 Veterinaria:', {
      id: veterinaria.id,
      idType: typeof veterinaria.id,
      nombre: veterinaria.nombre,
    });
    console.log('👤 Usuario:', {
      userId,
      userIdType: typeof userId,
      alias: userInfo.alias,
    });
    console.log('📊 Estado ANTES del toggle:', {
      favoritosIds,
      favoritosIdsLength: favoritosIds.length,
      favoritosCompletosLength: favoritosCompletos.length,
    });

    try {
      const esFavorito = favoritosIds.includes(veterinaria.id);
      console.log(`❓ ¿Es favorito ANTES? ${esFavorito}`);
      
      if (esFavorito) {
        console.log('❌ ELIMINANDO de favoritos...');
        await favoritesService.removeFavorite(veterinaria.id, userId);
        
        setFavoritosIds((prev) => {
          const nuevosIds = prev.filter((id) => id !== veterinaria.id);
          console.log('📤 Nuevos IDs después de ELIMINAR:', nuevosIds);
          
          // 🔍 DIAGNÓSTICO: Verificar si quedaron duplicados
          const idsUnicos = [...new Set(nuevosIds)];
          if (idsUnicos.length !== nuevosIds.length) {
            console.error('🚨 DUPLICADOS DETECTADOS después de eliminar!');
            console.error('  IDs con duplicados:', nuevosIds);
            console.error('  IDs únicos:', idsUnicos);
          }
          
          return nuevosIds;
        });
        
        setFavoritosCompletos((prev) => prev.filter((fav) => fav.id !== veterinaria.id));
        console.log(`✅ Favorito ELIMINADO: ${veterinaria.nombre}`);
      } else {
        console.log('⭐ AGREGANDO a favoritos...');
        await favoritesService.addFavorite(veterinaria, userId);
        
        setFavoritosIds((prev) => {
          const nuevosIds = [...prev, veterinaria.id];
          console.log('📥 Nuevos IDs después de AGREGAR:', nuevosIds);
          
          // 🔍 DIAGNÓSTICO: Verificar duplicados
          const idsUnicos = [...new Set(nuevosIds)];
          if (idsUnicos.length !== nuevosIds.length) {
            console.error('🚨 DUPLICADOS DETECTADOS después de agregar!');
            console.error('  IDs con duplicados:', nuevosIds);
            console.error('  IDs únicos:', idsUnicos);
          }
          
          return nuevosIds;
        });
        
        await cargarFavoritosCompletos();
        console.log(`✅ Favorito AGREGADO: ${veterinaria.nombre}`);
      }
      
      console.log('✅ ========== TOGGLE FAVORITO COMPLETADO ==========\n');
    } catch (error: any) {
      console.error('❌ Error toggle favorito:', error);
      
      // ✅ Manejo específico para error de invitado
      if (error.message === 'GUEST_NO_FAVORITES') {
        Alert.alert(
          '🔒 Función no disponible',
          'Los invitados no pueden agregar favoritos. Inicia sesión para continuar.',
          [{ text: 'OK' }]
        );
      } else {
        Alert.alert(
          'Error',
          'No se pudo modificar el favorito. Intenta nuevamente.'
        );
      }
    }
  };

  /**
   * Abre el modal de favoritos
   */
  const abrirModalFavoritos = async () => {
    await cargarFavoritosCompletos();
    setModalFavoritosVisible(true);
  };

  /**
   * Cierra el modal de favoritos
   */
  const cerrarModalFavoritos = () => {
    setModalFavoritosVisible(false);
  };

  /**
   * Selecciona un favorito del modal
   * Centra el mapa y muestra la card
   */
  const seleccionarFavorito = async (favorito: FavoritoVeterinaria) => {
    try {
      // Cerrar modal
      cerrarModalFavoritos();

      console.log(`⭐ Seleccionado favorito: ${favorito.nombre}`);

      // Centrar mapa en favorito con zoom cercano
      const region: RegionMapa = {
        latitude: favorito.coordenadas.latitude,
        longitude: favorito.coordenadas.longitude,
        latitudeDelta: 0.008, // ✅ MEJORADO: 800m (era 0.05 = 5km) - consistente con manejarTapMarcador
        longitudeDelta: 0.008,
      };

      if (mapRef.current) {
        mapRef.current.animateToRegion(region, 500);
      }

      setRegionMapa(region);

      // Buscar veterinarias en la zona para actualizar marcadores
      await buscarVeterinarias(favorito.coordenadas.latitude, favorito.coordenadas.longitude, 5000);

      // Buscar la veterinaria en los resultados
      const veterinariaEncontrada = veterinarias.find((v) => v.id === favorito.id);
      
      if (veterinariaEncontrada) {
        setVeterinariaSeleccionada(veterinariaEncontrada);
        setUsuarioInteractuando(true);
      } else {
        // Si no está en resultados, crear objeto temporal desde favorito
        const veterinariaTemp: Veterinaria = {
          id: favorito.id,
          nombre: favorito.nombre,
          direccion: favorito.direccion,
          coordenadas: favorito.coordenadas,
          telefono: favorito.telefono,
          calificacion: favorito.calificacion,
          foto: favorito.foto,
        };
        setVeterinariaSeleccionada(veterinariaTemp);
        setUsuarioInteractuando(true);
      }
    } catch (error) {
      console.error('Error seleccionando favorito:', error);
    }
  };

  /**
   * Elimina un favorito desde el modal
   */
  const eliminarFavoritoDesdeModal = async (favoritoId: string) => {
    try {
      const userId = userInfo?.id;
      await favoritesService.removeFavorite(favoritoId, userId);
      setFavoritosIds((prev) => prev.filter((id) => id !== favoritoId));
      setFavoritosCompletos((prev) => prev.filter((fav) => fav.id !== favoritoId));
      console.log(`🗑️ Favorito eliminado: ${favoritoId}`);
    } catch (error) {
      console.error('Error eliminando favorito:', error);
    }
  };

  /**
   * Abre Google Maps with indicaciones a la veterinaria
   * Intenta primero con la app nativa (mejor UX), fallback a web si no está instalada
   * 
   * Heurísticas de Nielsen aplicadas:
   * - #2: Relación con el mundo real (usa apps familiares: Google Maps)
   * - #3: Control y libertad (usuario decide si abrir, puede cancelar)
   * - #8: Ayuda con errores (fallback automático sin bloquear app)
   */
  const abrirDirecciones = async (veterinaria: Veterinaria) => {
    const { latitude, longitude } = veterinaria.coordenadas;
    
    // Construir URLs específicas por plataforma para app nativa
    const googleMapsAppUrl = Platform.select({
      ios: `comgooglemaps://?daddr=${latitude},${longitude}&directionsmode=driving`,
      android: `google.navigation:q=${latitude},${longitude}`,
    }) || '';
    
    // URL web universal como fallback (siempre funciona)
    const googleMapsWebUrl = `https://www.google.com/maps/dir/?api=1&destination=${latitude},${longitude}`;
    
    try {
      // ESTRATEGIA 1: Intentar abrir app nativa de Google Maps
      const canOpenApp = await Linking.canOpenURL(googleMapsAppUrl);
      
      if (canOpenApp) {
        console.log(`📱 Abriendo Google Maps app para: ${veterinaria.nombre}`);
        await Linking.openURL(googleMapsAppUrl);
      } else {
        // ESTRATEGIA 2: Fallback a navegador web
        console.log(`🌐 Google Maps app no disponible, abriendo en navegador`);
        await Linking.openURL(googleMapsWebUrl);
      }
    } catch (error) {
      // ESTRATEGIA 3: Fallback final si todo falla
      console.error('❌ Error abriendo Google Maps app:', error);
      
      try {
        // Último intento: forzar apertura en navegador web
        console.log(`🔄 Reintentando con URL web...`);
        await Linking.openURL(googleMapsWebUrl);
      } catch (webError) {
        // Error crítico: mostrar en consola (no bloquear app)
        console.error('❌ Error crítico abriendo Google Maps:', webError);
        // Nota: No mostramos alerta al usuario para no interrumpir UX
        // El sistema ya muestra su propio error si no puede abrir URLs
      }
    }
  };

  // ==================== HANDLERS DE INTERACCIÓN DEL MAPA ====================
  
  /**
   * Maneja el cambio de región cuando el usuario mueve el mapa
   * Implementa debounce y verificación de distancia mínima (3km) antes de re-buscar
   */
  const manejarCambioRegion = (nuevaRegion: RegionMapa) => {
    // Actualizar región actual
    setRegionMapa(nuevaRegion);
    
    // Si el usuario está interactuando con la card, no cerrarla automáticamente
    // Solo cerrar si hay movimiento significativo (delta grande)
    if (veterinariaSeleccionada && !usuarioInteractuando) {
      // Verificar si el cambio de región es intencional (movimiento grande)
      if (regionMapa) {
        const deltaLatChange = Math.abs(nuevaRegion.latitudeDelta - regionMapa.latitudeDelta);
        const deltaLngChange = Math.abs(nuevaRegion.longitudeDelta - regionMapa.longitudeDelta);
        const latChange = Math.abs(nuevaRegion.latitude - regionMapa.latitude);
        const lngChange = Math.abs(nuevaRegion.longitude - regionMapa.longitude);
        
        // Solo cerrar si hay cambio significativo (zoom o movimiento grande)
        const cambioSignificativo = 
          deltaLatChange > 0.02 || // Cambio de zoom
          deltaLngChange > 0.02 || 
          latChange > 0.015 ||     // Movimiento horizontal/vertical
          lngChange > 0.015;
        
        if (cambioSignificativo) {
          console.log('🗺️ Movimiento grande detectado, cerrando card');
          setVeterinariaSeleccionada(null);
          setModalDetallesVisible(false);
          setUsuarioInteractuando(false);
        }
      }
    }
    
    // Resetear flag de interacción después de 2 segundos
    if (usuarioInteractuando) {
      setTimeout(() => {
        setUsuarioInteractuando(false);
      }, 2000);
    }
    
    // Limpiar debounce anterior
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }
    
    // Aplicar debounce de 1 segundo (más tiempo para evitar spam)
    debounceTimerRef.current = setTimeout(() => {
      // Verificar si tenemos ubicación actual
      if (!ubicacionActual) {
        console.log('⚠️ No hay ubicación actual, no se puede re-buscar');
        return;
      }
      
      // Verificar si ya hicimos búsqueda en esta zona
      if (ultimaBusqueda) {
        const distancia = calcularDistancia(
          ultimaBusqueda.latitude,
          ultimaBusqueda.longitude,
          nuevaRegion.latitude,
          nuevaRegion.longitude
        );
        
        // Solo re-buscar si nos movimos más de 3km (antes 1km)
        if (distancia < 3) {
          console.log(`📍 Movimiento pequeño (${distancia.toFixed(2)}km), no se re-busca`);
          return;
        }
        
        console.log(`📍 Movimiento significativo (${distancia.toFixed(2)}km), re-buscando veterinarias...`);
      }
      
      // Re-buscar veterinarias en nueva ubicación
      buscarVeterinarias(nuevaRegion.latitude, nuevaRegion.longitude, 5000);
    }, 1000); // Aumentado de 800ms a 1000ms
  };
  
  /**
   * Cleanup del debounce timer al desmontar componente
   */
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  // ==================== HANDLERS DE ERROR ====================
  
  /**
   * Cierra el modal de error
   */
  const cerrarModalError = () => {
    setErrorMapa(null);
    setEstadoMapa('idle');
  };

  /**
   * Ejecuta la acción sugerida en el error (Heurística #3: Control y libertad)
   */
  const ejecutarAccionError = async () => {
    if (!errorMapa) return;
    
    if (errorMapa.accion === 'Ir a Configuración') {
      // Abrir configuración del sistema
      try {
        await Linking.openSettings();
        // No cerramos el modal, esperamos que el usuario vuelva
      } catch (error) {
        console.error('Error abriendo configuración:', error);
        // Fallback: cerrar modal
        cerrarModalError();
      }
    } else if (errorMapa.accion === 'Reintentar') {
      cerrarModalError();
      
      // Reintentar según tipo de error (Heurística #8: Ayuda contextual)
      if (errorMapa.tipo === 'permission_denied' || errorMapa.tipo === 'location_unavailable') {
        // Reintentar inicialización completa
        setTimeout(() => inicializarMapa(), 300);
      } else if (errorMapa.tipo === 'network_error' || errorMapa.tipo === 'api_error') {
        // Reintentar búsqueda en ubicación actual/última conocida
        const ubicacion = ubicacionActual || ultimaBusqueda;
        if (ubicacion) {
          setTimeout(() => buscarVeterinarias(ubicacion.latitude, ubicacion.longitude, 5000), 300);
        } else {
          setTimeout(() => inicializarMapa(), 300);
        }
      } else {
        // Error desconocido: reintentar todo
        setTimeout(() => inicializarMapa(), 300);
      }
    }
  };

  /**
   * Amplia el radio de búsqueda a 10km (Heurística #3: Control y libertad)
   */
  const ampliarBusqueda = async () => {
    const ubicacion = ubicacionActual || ultimaBusqueda;
    if (!ubicacion) {
      console.log('⚠️ No hay ubicación disponible para ampliar búsqueda');
      return;
    }

    console.log('🔍 Ampliando búsqueda a 10km desde ubicación actual...');
    setErrorMapa(null); // Limpiar errores antes de ampliar
    setBusquedaTexto(''); // Limpiar búsqueda por texto
    await buscarVeterinarias(ubicacion.latitude, ubicacion.longitude, 10000);
  };

  // ==================== ESTILOS DEL MAPA SEGÚN TEMA ====================
  /**
   * Heurística #4 (Consistencia): Los estilos del mapa se adaptan al tema de la app
   * Heurística #7 (Diseño minimalista): Colores sutiles que no distraen del contenido
   * Fix: Usa activeTheme en vez de theme para soportar correctamente modo 'auto'
   */
  const mapStyle = activeTheme === 'dark'
    ? [
        // Dark Theme - Tonos oscuros con mejor contraste
        { elementType: 'geometry', stylers: [{ color: '#1a1f2e' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#1a1f2e' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#8a8f9f' }] },
        {
          featureType: 'administrative.locality',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#e8b87d' }],
        },
        {
          featureType: 'poi',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#e8b87d' }],
        },
        {
          featureType: 'poi',
          elementType: 'labels.icon',
          stylers: [{ visibility: 'off' }], // Ocultar íconos POI para reducir ruido visual
        },
        {
          featureType: 'poi.park',
          elementType: 'geometry',
          stylers: [{ color: '#2d3f43' }],
        },
        {
          featureType: 'poi.park',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#7fa285' }],
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ color: '#2c3544' }],
        },
        {
          featureType: 'road',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#1e2633' }],
        },
        {
          featureType: 'road',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#a8b0c0' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry',
          stylers: [{ color: '#5a4f3a' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#3d342a' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#f9e4b8' }],
        },
        {
          featureType: 'transit',
          elementType: 'geometry',
          stylers: [{ color: '#3a4152' }],
        },
        {
          featureType: 'transit.station',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#e8b87d' }],
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#0d1929' }],
        },
        {
          featureType: 'water',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#5e6875' }],
        },
        {
          featureType: 'water',
          elementType: 'labels.text.stroke',
          stylers: [{ color: '#0d1929' }],
        },
      ]
    : [
        // Light Theme - Tonos claros y vibrantes para mejor legibilidad
        { elementType: 'geometry', stylers: [{ color: '#f5f5f5' }] },
        { elementType: 'labels.text.fill', stylers: [{ color: '#616161' }] },
        { elementType: 'labels.text.stroke', stylers: [{ color: '#f5f5f5' }] },
        {
          featureType: 'administrative',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#c9c9c9' }],
        },
        {
          featureType: 'administrative.land_parcel',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#bdbdbd' }],
        },
        {
          featureType: 'administrative.locality',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#424242' }],
        },
        {
          featureType: 'poi',
          elementType: 'geometry',
          stylers: [{ color: '#eeeeee' }],
        },
        {
          featureType: 'poi',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#757575' }],
        },
        {
          featureType: 'poi.park',
          elementType: 'geometry',
          stylers: [{ color: '#c8e6c9' }], // Verde suave para parques
        },
        {
          featureType: 'poi.park',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#388e3c' }],
        },
        {
          featureType: 'road',
          elementType: 'geometry',
          stylers: [{ color: '#ffffff' }],
        },
        {
          featureType: 'road.arterial',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#757575' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry',
          stylers: [{ color: '#ffeb3b' }], // Amarillo para autopistas
        },
        {
          featureType: 'road.highway',
          elementType: 'geometry.stroke',
          stylers: [{ color: '#f9a825' }],
        },
        {
          featureType: 'road.highway',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#616161' }],
        },
        {
          featureType: 'road.local',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#9e9e9e' }],
        },
        {
          featureType: 'transit',
          elementType: 'geometry',
          stylers: [{ color: '#e0e0e0' }],
        },
        {
          featureType: 'transit.station',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#757575' }],
        },
        {
          featureType: 'water',
          elementType: 'geometry',
          stylers: [{ color: '#b3e5fc' }], // Azul claro para agua
        },
        {
          featureType: 'water',
          elementType: 'labels.text.fill',
          stylers: [{ color: '#0277bd' }],
        },
        {
          featureType: 'water',
          elementType: 'labels.text.stroke',
          stylers: [{ color: '#e1f5fe' }],
        },
      ];

  // ==================== RENDER ====================
  
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      {/* ✅ Header Row - Solo SearchBar (PUNTO 6.2: más ancha, top ajustado) */}
      <View style={styles.headerRow}>
        {/* SearchBar Container - Ahora ocupa todo el ancho */}
        <View style={styles.searchBarWrapper}>
          {buscandoTexto ? (
            <SearchBarSkeleton />
          ) : (
            <SearchBar
              placeholder="Buscar dirección o zona..."
              value={busquedaTexto || ''}
              onChangeText={setBusquedaTexto}
              onSearch={buscarPorTexto}
              onClear={limpiarBusqueda}
              isLoading={buscandoTexto}
              autoFocus={false}
              suggestions={sugerencias}
              onSelectSuggestion={manejarSeleccionSugerencia}
            />
          )}
        </View>
      </View>

      {/* ✅ PUNTO 6.1: Botones flotantes en lateral derecho (estilo Google Maps) */}
      {permisoUbicacion === 'granted' && ubicacionActual && (
        <View style={styles.floatingButtons}>
          {/* Botón "Mi Ubicación" */}
          <TouchableOpacity
            style={[styles.floatingButton, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}
            onPress={centrarEnUbicacion}
            activeOpacity={0.8}
          >
            <Icon name="navigate" size={24} color={colors.primary} />
          </TouchableOpacity>

          {/* Botón "Favoritos" */}
          <TouchableOpacity
            style={[styles.floatingButton, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}
            onPress={abrirModalFavoritos}
            activeOpacity={0.8}
          >
            <Icon name="star" size={24} color="#FFD700" />
            {favoritosIds.length > 0 && (
              <View style={[styles.floatingButtonBadge, { backgroundColor: colors.primary }]}>
                <Text style={styles.floatingButtonBadgeText}>
                  {favoritosIds.length > 99 ? '99+' : favoritosIds.length}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </View>
      )}

      {/* Mapa principal */}
      <MapView
          ref={mapRef}
          provider={PROVIDER_GOOGLE}
          style={styles.map}
          customMapStyle={mapStyle}
          initialRegion={
            regionMapa || {
              latitude: -17.7833, // Cochabamba, Bolivia (default)
              longitude: -63.1821,
              latitudeDelta: 0.1,
              longitudeDelta: 0.1,
            }
          }
          showsUserLocation={permisoUbicacion === 'granted'}
          showsMyLocationButton={false}
          showsCompass={true}
          rotateEnabled={true}
          pitchEnabled={false}
          onRegionChangeComplete={manejarCambioRegion}
        >
          {/* Marcador de ubicación actual (personalizado) */}
          {ubicacionActual && (
            <Marker
              coordinate={ubicacionActual}
              anchor={{ x: 0.5, y: 0.5 }}
              tracksViewChanges={false}
            >
              <View style={styles.userLocationMarker}>
                <View style={[styles.userLocationDot, { backgroundColor: colors.primary }]} />
                <View style={[styles.userLocationRing, { borderColor: colors.primary }]} />
              </View>
            </Marker>
          )}

          {/* Marcadores de veterinarias */}
          {veterinarias.map((veterinaria, index) => {
            // ✅ Solo calcular esFavorito si está autenticado
            const esFavorito = isAuthenticated ? favoritosIds.includes(veterinaria.id) : false;
            
            // 🔍 LOG de comparación para diagnóstico
            if (index === 0 || esFavorito) {
              console.log(`🏥 Marcador [${index}] ${veterinaria.nombre}:`, {
                vetId: veterinaria.id,
                vetIdType: typeof veterinaria.id,
                esFavorito,
                favoritosIds,
                comparaciones: favoritosIds.map(fId => ({
                  favoritoId: fId,
                  favoritoIdType: typeof fId,
                  veterinariaId: veterinaria.id,
                  match: fId === veterinaria.id,
                  strictEqual: fId === veterinaria.id,
                })),
              });
            }
            
            return (
              <VeterinariaMarker
                key={veterinaria.id}
                veterinaria={veterinaria}
                seleccionado={veterinariaSeleccionada?.id === veterinaria.id}
                esFavorito={esFavorito}
                onPress={manejarTapMarcador}
              />
            );
          })}
        </MapView>

        {/* Skeleton de marcadores durante carga (Heurística #1: Visibilidad del estado) */}
        {estadoMapa === 'loading' && veterinarias.length === 0 && (
          <MapSkeletonLoader />
        )}

        {/* Card de veterinaria seleccionada */}
        {veterinariaSeleccionada && !modalDetallesVisible && (
          <VeterinariaCard
            veterinaria={veterinariaSeleccionada}
            esFavorito={favoritosIds.includes(veterinariaSeleccionada.id)}
            onPressFavorito={() => toggleFavorito(veterinariaSeleccionada)}
            onPressCard={abrirModalDetalles}
            onPressDirecciones={() => abrirDirecciones(veterinariaSeleccionada)}
          />
        )}

        {/* Modal de detalles completos */}
        <VeterinariaDetailModal
          visible={modalDetallesVisible}
          veterinaria={veterinariaSeleccionada}
          esFavorito={veterinariaSeleccionada ? favoritosIds.includes(veterinariaSeleccionada.id) : false}
          onClose={cerrarModalDetalles}
          onToggleFavorito={() => veterinariaSeleccionada && toggleFavorito(veterinariaSeleccionada)}
          onPressDirecciones={() => veterinariaSeleccionada && abrirDirecciones(veterinariaSeleccionada)}
        />

        {/* Modal de Favoritos */}
        <Modal
          visible={modalFavoritosVisible}
          animationType="slide"
          transparent
          onRequestClose={cerrarModalFavoritos}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.favoritosModal, { backgroundColor: colors.surface }]}>
              {/* Header del modal */}
              <View style={styles.favoritosHeader}>
                <View style={styles.favoritosTitleRow}>
                  <Icon name="star" size={24} color="#FFD700" />
                  <Text style={[styles.favoritosTitle, { color: colors.text }]}>Mis Favoritos</Text>
                </View>
                <TouchableOpacity onPress={cerrarModalFavoritos} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                  <Icon name="close" size={24} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>

              {/* Lista de favoritos */}
              {favoritosCompletos.length === 0 ? (
                <View style={styles.emptyFavoritos}>
                  <Icon name="star-outline" size={64} color={colors.border} />
                  <Text style={[styles.emptyFavoritosText, { color: colors.textSecondary }]}>
                    No tienes veterinarias favoritas
                  </Text>
                  <Text style={[styles.emptyFavoritosSubtext, { color: colors.textSecondary }]}>
                    Toca la estrella en las veterinarias para guardarlas aquí
                  </Text>
                </View>
              ) : (
                <FlatList
                  data={favoritosCompletos}
                  keyExtractor={(item, index) => item.id || `favorito-${index}`}
                  contentContainerStyle={styles.favoritosListContent}
                  showsVerticalScrollIndicator={true}
                  bounces={true}
                  renderItem={({ item }) => (
                    <TouchableOpacity
                      style={[styles.favoritoItem, { backgroundColor: colors.background, borderColor: colors.border }]}
                      onPress={() => seleccionarFavorito(item)}
                      activeOpacity={0.7}
                    >
                      {/* Info del favorito */}
                      <View style={styles.favoritoInfo}>
                        <View style={styles.favoritoTitleRow}>
                          <Icon name="medical" size={18} color={colors.primary} style={styles.favoritoIcon} />
                          <Text style={[styles.favoritoNombre, { color: colors.text }]} numberOfLines={1}>
                            {item.nombre}
                          </Text>
                        </View>
                        <Text style={[styles.favoritoDireccion, { color: colors.textSecondary }]} numberOfLines={1}>
                          {item.direccion}
                        </Text>
                        {item.calificacion && (
                          <View style={styles.favoritoRating}>
                            <Icon name="star" size={14} color="#FFD700" />
                            <Text style={[styles.favoritoRatingText, { color: colors.textSecondary }]}>
                              {item.calificacion.toFixed(1)}
                            </Text>
                          </View>
                        )}
                      </View>

                      {/* Botón eliminar */}
                      <TouchableOpacity
                        style={[styles.favoritoDeleteButton, { backgroundColor: colors.error + '15' }]}
                        onPress={(e) => {
                          e.stopPropagation();
                          eliminarFavoritoDesdeModal(item.id);
                        }}
                        activeOpacity={0.7}
                        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      >
                        <Icon name="trash-outline" size={18} color={colors.error} />
                      </TouchableOpacity>
                    </TouchableOpacity>
                  )}
                />
              )}
            </View>
          </View>
        </Modal>

        {/* Modal de error mejorado (Heurística #1, #3, #5, #8) */}
        <ErrorMapState
          error={errorMapa}
          visible={errorMapa !== null}
          onClose={cerrarModalError}
          onAction={ejecutarAccionError}
        />

        {/* Estado vacío - Sin veterinarias (Heurística #1, #7, #8) */}
        {estadoMapa === 'loaded' && veterinarias.length === 0 && (
          <NoResultsState
            searchQuery={busquedaTexto}
            onExpandSearch={ampliarBusqueda}
            onClose={limpiarBusqueda}
          />
        )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  // SearchBar
  searchBarContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 70 : 70,
    left: 20,
    right: 20,
    zIndex: 10,
  },
  
  // ✅ PUNTO 6.2: Header Row - Solo SearchBar (más ancha, top ajustado)
  headerRow: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 50 : 50, // ✅ Ajustado de 45 a 50px para más "aire"
    left: 8,
    right: 8,
    zIndex: 10,
    // Sin flexDirection row ni gap - solo contiene SearchBar
  },
  
  searchBarWrapper: {
    flex: 1,
  },
  
  // ✅ PUNTO 6.1: Contenedor de botones flotantes (lateral derecho, estilo Google Maps)
  floatingButtons: {
    position: 'absolute',
    right: 16,
    bottom: Platform.OS === 'ios' ? 250 : 240, // Por encima de VeterinariaCard (20 + 180 + margen)
    flexDirection: 'column',
    gap: 8,
    zIndex: 10,
  },
  
  // ✅ Estilo para botones flotantes
  floatingButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  
  // ✅ Badge para contador de favoritos
  floatingButtonBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 6,
  },
  
  floatingButtonBadgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
  
  // Marcador de ubicación del usuario
  userLocationMarker: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userLocationDot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 3,
    borderColor: '#FFFFFF',
  },
  userLocationRing: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 2,
    opacity: 0.3,
  },
  // Botón "Mi Ubicación"
  myLocationButton: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 220 : 200, // Más arriba para no tapar con VeterinariaCard
    right: 16,
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  // Modal de error
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  // Modal de Favoritos
  favoritosModal: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  favoritosHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  favoritosTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoritosTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginLeft: 12,
  },
  emptyFavoritos: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyFavoritosText: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 16,
    textAlign: 'center',
  },
  emptyFavoritosSubtext: {
    fontSize: 13,
    marginTop: 8,
    textAlign: 'center',
  },
  favoritosListContent: {
    padding: 16,
    paddingBottom: 24,
  },
  favoritoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
    borderWidth: 1,
  },
  favoritoInfo: {
    flex: 1,
    marginRight: 12,
  },
  favoritoTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  favoritoIcon: {
    marginRight: 6,
  },
  favoritoNombre: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  favoritoDireccion: {
    fontSize: 13,
    marginBottom: 4,
  },
  favoritoRating: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  favoritoRatingText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  favoritoDeleteButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});