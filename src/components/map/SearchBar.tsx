// src/components/map/SearchBar.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  Keyboard,
  Platform,
  ActivityIndicator,
  FlatList,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import type { AutocompleteSuggestion } from '../../models';

/**
 * Props del componente SearchBar con autocompletado
 * 
 * Heurísticas de Nielsen aplicadas:
 * #1 Visibilidad del estado: Muestra sugerencias en tiempo real
 * #6 Reconocimiento vs Recuerdo: Ayuda al usuario sin memorizar nombres exactos
 * #7 Diseño minimalista: Máximo 4 sugerencias, UI limpia
 */
interface SearchBarProps {
  placeholder?: string;
  onSearch: (query: string) => void;
  onClear?: () => void;
  isLoading?: boolean;
  autoFocus?: boolean;
  /** Valor controlado del input (si se proporciona, el componente es controlado) */
  value?: string;
  /** Callback en cada cambio de texto (permite control desde padre) */
  onChangeText?: (text: string) => void;
  /** Array de sugerencias de autocompletado (máximo 4) */
  suggestions?: AutocompleteSuggestion[];
  /** Callback al seleccionar una sugerencia */
  onSelectSuggestion?: (suggestion: AutocompleteSuggestion) => void;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  placeholder = 'Buscar dirección o zona...',
  onSearch,
  onClear,
  isLoading = false,
  autoFocus = false,
  value, // ✅ NUEVO: Valor controlado
  onChangeText, // ✅ NUEVO: Callback de cambio
  suggestions = [],
  onSelectSuggestion,
}) => {
  const { colors, fonts } = useTheme();
  
  // Estado interno (solo se usa si NO está controlado)
  const [internalText, setInternalText] = useState('');
  
  // Usar valor controlado si existe, sino usar estado interno
  const searchText = value !== undefined ? value : internalText;
  
  const [isFocused, setIsFocused] = useState(false);

  // Determinar si mostrar dropdown
  // Heurística #1: Solo mostrar cuando hay foco Y hay sugerencias disponibles
  const showDropdown = isFocused && suggestions.length > 0;

  /**
   * Maneja cambios en el texto del input
   * Heurística #1: Visibilidad del estado - Notifica cambios en tiempo real
   */
  const handleChangeText = (text: string) => {
    // Actualizar estado interno solo si NO controlado
    if (value === undefined) {
      setInternalText(text);
    }
    
    // Siempre notificar al padre si existe callback
    if (onChangeText) {
      onChangeText(text);
    }
  };

  // Manejar búsqueda
  const handleSearch = () => {
    if (searchText.trim().length > 0) {
      Keyboard.dismiss();
      onSearch(searchText.trim());
    }
  };

  // Limpiar búsqueda y cerrar dropdown
  // Heurística #3: Control y libertad del usuario
  const handleClear = () => {
    // Actualizar estado interno solo si NO controlado
    if (value === undefined) {
      setInternalText('');
    }
    
    // Notificar al padre del cambio de texto
    if (onChangeText) {
      onChangeText('');
    }
    
    if (onClear) {
      onClear();
    }
  };

  // Detectar Enter en teclado
  const handleSubmitEditing = () => {
    handleSearch();
  };

  /**
   * Maneja la selección de una sugerencia
   * Heurística #3: Control y libertad - Cierra dropdown y ejecuta acción
   * Heurística #6: Facilita reconocimiento sobre recuerdo
   */
  const handleSelectSuggestion = (suggestion: AutocompleteSuggestion) => {
    // Actualizar estado interno solo si NO controlado
    if (value === undefined) {
      setInternalText(suggestion.description);
    }
    
    // Notificar al padre del cambio de texto
    if (onChangeText) {
      onChangeText(suggestion.description);
    }
    
    // Cerrar teclado y dropdown
    Keyboard.dismiss();
    setIsFocused(false);
    
    // Notificar selección al padre
    if (onSelectSuggestion) {
      onSelectSuggestion(suggestion);
    }
  };

  // Cerrar dropdown al perder foco
  const handleBlur = () => {
    // Delay para permitir tap en sugerencias
    setTimeout(() => {
      setIsFocused(false);
    }, 200);
  };

  /**
   * Obtener icono según tipo de lugar
   * Heurística #2: Relación con mundo real (iconos intuitivos)
   * 
   * @param types - Array opcional de tipos de lugar
   * @returns Nombre del icono de Ionicons
   */
  const getIconForType = (types?: string[]): string => {
    // ✅ Validar que types existe y es array
    if (!types || !Array.isArray(types) || types.length === 0) {
      return 'pin-outline'; // Fallback si types es undefined o vacío
    }
    
    if (types.includes('route') || types.includes('street_address')) {
      return 'navigate-outline'; // Carretera/calle
    }
    if (types.includes('establishment') || types.includes('point_of_interest')) {
      return 'business-outline'; // Negocio/establecimiento
    }
    if (types.includes('locality') || types.includes('administrative_area')) {
      return 'location-outline'; // Ciudad/zona administrativa
    }
    return 'pin-outline'; // Por defecto
  };

  /**
   * Renderizar una sugerencia individual
   * Heurística #7: Diseño minimalista y claro
   * Heurística #5: Prevención de errores - valida datos antes de renderizar
   */
  const renderSuggestion = ({ item }: { item: AutocompleteSuggestion }) => {
    // ✅ Validación ULTRA-ROBUSTA con type checking estricto
    if (
      !item ||
      typeof item !== 'object' ||
      typeof item.placeId !== 'string' || item.placeId.trim().length === 0 ||
      typeof item.mainText !== 'string' || item.mainText.trim().length === 0 ||
      typeof item.secondaryText !== 'string' || item.secondaryText.trim().length === 0
    ) {
      console.warn('⚠️ Sugerencia con datos inválidos detectada:', {
        item,
        mainTextType: typeof item?.mainText,
        secondaryTextType: typeof item?.secondaryText,
      });
      return null; // No renderizar nada si hay datos inválidos
    }

    return (
    <TouchableOpacity
      style={[styles.suggestionItem, { borderBottomColor: colors.border }]}
      onPress={() => handleSelectSuggestion(item)}
      activeOpacity={0.7}
    >
      {/* Icono del tipo de lugar */}
      <View style={[styles.suggestionIcon, { backgroundColor: colors.primary + '15' }]}>
        <Icon
          name={getIconForType(item.types)}
          size={18}
          color={colors.primary}
        />
      </View>

      {/* Textos de la sugerencia */}
      <View style={styles.suggestionTextContainer}>
        {/* ✅ Forzar String() como medida adicional de seguridad */}
        <Text
          style={[styles.suggestionMainText, { color: colors.text }]}
          numberOfLines={1}
        >
          {String(item.mainText).trim()}
        </Text>
        <Text
          style={[styles.suggestionSecondaryText, { color: colors.textSecondary }]}
          numberOfLines={1}
        >
          {String(item.secondaryText).trim()}
        </Text>
      </View>

      {/* Indicador de distancia (opcional) */}
      {/* Heurística #1: Mostrar solo si distanceMeters es válido (número > 0) */}
      {typeof item.distanceMeters === 'number' && item.distanceMeters > 0 && (
        <Text style={[styles.distanceText, { color: colors.textSecondary }]}>
          {item.distanceMeters < 1000
            ? `${Math.round(item.distanceMeters)}m`
            : `${(item.distanceMeters / 1000).toFixed(1)}km`
          }
        </Text>
      )}
    </TouchableOpacity>
    );
  };

  return (
    <View style={styles.wrapper}>
      {/* SearchBar principal */}
      <View
        style={[
          styles.container,
          {
            backgroundColor: colors.surface,
            borderColor: isFocused ? colors.primary : colors.border,
            shadowColor: colors.shadow,
          },
        ]}
      >
        {/* Icono de búsqueda */}
        <Icon
          name="search-outline"
          size={20}
          color={isFocused ? colors.primary : colors.textSecondary}
          style={styles.searchIcon}
        />

        {/* Input de texto */}
          <TextInput
            style={[
              styles.input,
              {
                color: colors.text,
                fontSize: fonts.body,
              },
            ]}
            placeholder={placeholder || 'Buscar...'}
            placeholderTextColor={colors.textSecondary}
            value={searchText || ''}
            onChangeText={handleChangeText}
            onSubmitEditing={handleSubmitEditing}
            onFocus={() => setIsFocused(true)}
            onBlur={handleBlur}
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            autoFocus={autoFocus}
            maxLength={100}
          />
        
        {/* Botón de limpiar o loading */}
        {isLoading ? (
          <ActivityIndicator
            size="small"
            color={colors.primary}
            style={styles.clearButton}
          />
        ) : searchText.length > 0 ? (
          <TouchableOpacity
            style={styles.clearButton}
            onPress={handleClear}
            activeOpacity={0.6}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Icon name="close-circle" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        ) : null}

        {/* Botón de búsqueda (solo visible si hay texto) */}
        {searchText.length > 0 && !isLoading && (
          <TouchableOpacity
            style={[styles.searchButton, { backgroundColor: colors.primary }]}
            onPress={handleSearch}
            activeOpacity={0.8}
          >
            <Icon name="search" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        )}
      </View>

      {/* 
        Dropdown de Sugerencias 
        Heurística #1: Visibilidad del estado (muestra sugerencias disponibles)
        Heurística #7: Diseño minimalista (máximo 4 sugerencias)
      */}
      {showDropdown && Array.isArray(suggestions) && suggestions.length > 0 && (
        <View
          style={[
            styles.dropdownContainer,
            {
              backgroundColor: colors.surface,
              shadowColor: colors.shadow,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Lista de sugerencias (máximo 4) */}
          <FlatList
            data={suggestions.slice(0, 4)} // Limitar a 4 sugerencias (evita scroll)
            keyExtractor={(item) => item.placeId}
            renderItem={renderSuggestion}
            scrollEnabled={false} // Sin scroll (4 elementos fijos)
            keyboardShouldPersistTaps="handled" // Permitir tap en sugerencias
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  // Contenedor principal (wrapper para SearchBar + Dropdown)
  wrapper: {
    position: 'relative', // Permite posicionamiento absoluto del dropdown
    width: '100%',
  },

  // SearchBar
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
    borderRadius: 12,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  searchIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    paddingVertical: 4,
    paddingRight: 8,
  },
  clearButton: {
    marginLeft: 4,
    padding: 4,
  },
  searchButton: {
    marginLeft: 8,
    width: 36,
    height: 36,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // Dropdown de sugerencias
  dropdownContainer: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 56 : 52, // Justo debajo del SearchBar
    left: 0,
    right: 0,
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 280, // ~56px por sugerencia × 5 = 280px
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 1000, // Sobre otros elementos
  },

  // Sugerencia individual
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    minHeight: 56,
  },

  // Icono de tipo de lugar
  suggestionIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },

  // Contenedor de textos
  suggestionTextContainer: {
    flex: 1,
    justifyContent: 'center',
  },

  // Texto principal (mainText)
  suggestionMainText: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 2,
  },

  // Texto secundario (secondaryText)
  suggestionSecondaryText: {
    fontSize: 13,
    fontWeight: '400',
  },

  // Texto de distancia (opcional)
  distanceText: {
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
  },
});