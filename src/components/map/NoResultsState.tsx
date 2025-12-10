// src/components/map/NoResultsState.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Componente de Estado Vacío - Sin Veterinarias Encontradas
 * 
 * Heurísticas de Nielsen aplicadas:
 * #1 Visibilidad del estado: Indica claramente que no hay resultados
 * #2 Relación con el mundo real: Usa lenguaje amigable y comprensible
 * #3 Control y libertad: Ofrece acciones para continuar (ampliar búsqueda)
 * #7 Diseño minimalista: Interfaz simple y clara
 * #8 Ayuda: Sugiere acciones concretas al usuario
 * 
 * @component
 */

interface NoResultsStateProps {
  onExpandSearch?: () => void;
  onClose?: () => void;
  searchQuery?: string;
}

export const NoResultsState: React.FC<NoResultsStateProps> = ({
  onExpandSearch,
  onClose,
  searchQuery,
}) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      {/* Botón cerrar - Heurística #3: Control y libertad */}
      {onClose && (
        <TouchableOpacity
          style={styles.closeButton}
          onPress={onClose}
          activeOpacity={0.7}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <Icon name="close" size={24} color={colors.textSecondary} />
        </TouchableOpacity>
      )}
      {/* Icono ilustrativo */}
      <View style={[styles.iconContainer, { backgroundColor: colors.border + '30' }]}>
        <Icon name="search-outline" size={64} color={colors.textSecondary} />
      </View>

      {/* Título */}
      <Text style={[styles.title, { color: colors.text }]}>
        No se encontraron veterinarias
      </Text>

      {/* Mensaje descriptivo (Heurística #8: Ayuda) */}
      <Text style={[styles.message, { color: colors.textSecondary }]}>
        {searchQuery 
          ? `No hay resultados para "${searchQuery}" en esta zona`
          : 'No hay veterinarias registradas en esta área'
        }
      </Text>

      {/* Sugerencias (Heurística #2: Lenguaje claro) */}
      <View style={styles.suggestionsList}>
        <View style={styles.suggestionItem}>
          <Icon name="arrow-redo" size={18} color={colors.primary} />
          <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>
            Mueve el mapa a otra zona
          </Text>
        </View>
        <View style={styles.suggestionItem}>
          <Icon name="arrow-redo" size={18} color={colors.primary} />
          <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>
            Amplía el radio de búsqueda
          </Text>
        </View>
        <View style={styles.suggestionItem}>
          <Icon name="arrow-redo" size={18} color={colors.primary} />
          <Text style={[styles.suggestionText, { color: colors.textSecondary }]}>
            Prueba con otra búsqueda
          </Text>
        </View>
      </View>

      {/* Botón de acción (Heurística #3: Control) */}
      {onExpandSearch && (
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onExpandSearch}
          activeOpacity={0.7}
        >
          <Icon name="expand-outline" size={20} color="#FFFFFF" />
          <Text style={styles.buttonText}>
            Ampliar búsqueda a 10km
          </Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100,
    left: 20,
    right: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(0,0,0,0.05)',
  },
  iconContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  suggestionsList: {
    width: '100%',
    marginBottom: 20,
  },
  suggestionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  suggestionText: {
    fontSize: 14,
    marginLeft: 12,
    flex: 1,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 14,
    gap: 8,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
