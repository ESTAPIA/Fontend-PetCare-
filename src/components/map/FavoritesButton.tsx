// src/components/map/FavoritesButton.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';

interface FavoritesButtonProps {
  count: number;
  onPress: () => void;
  position?: 'bottom-right' | 'header'; // ✅ NUEVO
}

export const FavoritesButton: React.FC<FavoritesButtonProps> = ({
  count,
  onPress,
  position = 'bottom-right', // ✅ Por defecto mantiene comportamiento anterior
}) => {
  const { colors } = useTheme();

  // ✅ NUEVO: Estilos según posición
  const containerStyle = position === 'header'
    ? styles.headerContainer
    : styles.floatingContainer;

  return (
    <TouchableOpacity
      style={[
        containerStyle,
        {
          backgroundColor: colors.surface,
          shadowColor: colors.shadow,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <Icon name="star" size={24} color="#FFD700" />
      {count > 0 && (
        <View style={[styles.badge, { backgroundColor: colors.primary }]}>
          <Text style={styles.badgeText}>{count > 99 ? '99+' : count}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  // ✅ Estilo original (flotante abajo derecha)
  floatingContainer: {
    position: 'absolute',
    bottom: Platform.OS === 'ios' ? 160 : 140,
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

  // ✅ NUEVO: Estilo para header (más compacto)
  headerContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },

  badge: {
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

  badgeText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: 'bold',
  },
});
