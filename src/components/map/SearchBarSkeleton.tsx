// src/components/map/SearchBarSkeleton.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Skeleton para SearchBar durante búsquedas
 * 
 * Heurísticas de Nielsen aplicadas:
 * #1 Visibilidad del estado: Muestra que hay una búsqueda activa
 * #4 Consistencia: Mantiene posición y tamaño del SearchBar real
 * #7 Diseño minimalista: Shimmer sutil que no distrae
 * 
 * @component
 */
export const SearchBarSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1000,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
      ])
    );
    shimmer.start();

    return () => shimmer.stop();
  }, [shimmerAnim]);

  // Gradiente de izquierda a derecha (simula "carga")
  const translateX = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [-200, 200],
  });

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          shadowColor: colors.shadow,
        },
      ]}
    >
      {/* Barra shimmer que se mueve */}
      <Animated.View
        style={[
          styles.shimmer,
          {
            backgroundColor: colors.primary,
            transform: [{ translateX }],
          },
        ]}
      />
      
      {/* Círculo izquierdo (icono de búsqueda) */}
      <View style={[styles.iconSkeleton, { backgroundColor: colors.border }]} />
      
      {/* Barra central (texto de búsqueda) */}
      <View style={[styles.textSkeleton, { backgroundColor: colors.border }]} />
      
      {/* Círculo derecho (icono de limpiar) */}
      <View style={[styles.iconSkeleton, styles.iconRight, { backgroundColor: colors.border }]} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 50,
    borderRadius: 25,
    paddingHorizontal: 16,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    overflow: 'hidden', // Para contener el shimmer
  },
  shimmer: {
    position: 'absolute',
    left: -200,
    top: 0,
    bottom: 0,
    width: 200,
    opacity: 0.15,
  },
  iconSkeleton: {
    width: 24,
    height: 24,
    borderRadius: 12,
  },
  iconRight: {
    marginLeft: 'auto',
  },
  textSkeleton: {
    flex: 1,
    height: 16,
    borderRadius: 8,
    marginLeft: 12,
    marginRight: 12,
  },
});
