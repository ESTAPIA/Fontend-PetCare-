// src/components/map/MapSkeletonLoader.tsx
import React, { useEffect, useRef } from 'react';
import {
  View,
  StyleSheet,
  Animated,
  Easing,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

/**
 * Skeleton Loader para MapScreen
 * 
 * Heurísticas de Nielsen aplicadas:
 * #1 Visibilidad del estado: Indica claramente que el contenido está cargando
 * #2 Relación con el mundo real: Simula la forma final del contenido (marcadores)
 * #4 Consistencia: Usa colores del tema, mantiene estilo coherente
 * #7 Diseño minimalista: Formas simples que no distraen
 * 
 * @component
 */
export const MapSkeletonLoader: React.FC = () => {
  const { colors } = useTheme();
  const shimmerAnim = useRef(new Animated.Value(0)).current;

  // Animación de shimmer (pulso suave)
  useEffect(() => {
    const shimmer = Animated.loop(
      Animated.sequence([
        Animated.timing(shimmerAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(shimmerAnim, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: true,
        }),
      ]),
    );
    shimmer.start();

    return () => shimmer.stop();
  }, [shimmerAnim]);

  // Interpolación de opacidad para efecto shimmer
  const opacity = shimmerAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={styles.container}>
      {/* Marcadores skeleton - Simulan veterinarias en el mapa */}
      <Animated.View
        style={[
          styles.markerSkeleton,
          styles.marker1,
          { backgroundColor: colors.primary, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.markerSkeleton,
          styles.marker2,
          { backgroundColor: colors.primary, opacity },
        ]}
      />
      <Animated.View
        style={[
          styles.markerSkeleton,
          styles.marker3,
          { backgroundColor: colors.primary, opacity },
        ]}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    ...StyleSheet.absoluteFillObject,
    pointerEvents: 'none', // No bloquea interacciones con el mapa
  },
  markerSkeleton: {
    position: 'absolute',
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 3,
    borderColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  // Posiciones distribuidas en el mapa (simulan ubicaciones de veterinarias)
  marker1: {
    top: '35%',
    left: '25%',
  },
  marker2: {
    top: '50%',
    right: '30%',
  },
  marker3: {
    bottom: '40%',
    left: '50%',
  },
});
