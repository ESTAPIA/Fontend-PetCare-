import React, { useRef } from 'react';
import { View, StyleSheet, Dimensions, GestureResponderEvent } from 'react-native';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

// Umbral de distancia: 25% del ancho de pantalla (más deliberado que el 18% anterior)
const SWIPE_THRESHOLD = SCREEN_WIDTH * 0.25;

// Factor de dirección: el movimiento horizontal debe ser al menos 2x el vertical
// Esto previene navegaciones accidentales al hacer scroll diagonal
const DIRECTION_FACTOR = 2;

interface SwipeableScreenProps {
  children: React.ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  enabled?: boolean;
}

export const SwipeableScreen: React.FC<SwipeableScreenProps> = ({
  children,
  onSwipeLeft,
  onSwipeRight,
  enabled = true,
}) => {
  // Usar useRef para mantener las posiciones entre renders
  const startX = useRef(0);
  const startY = useRef(0);

  const handleTouchStart = (e: GestureResponderEvent) => {
    if (enabled) {
      startX.current = e.nativeEvent.pageX;
      startY.current = e.nativeEvent.pageY;
    }
  };

  const handleTouchEnd = (e: GestureResponderEvent) => {
    if (!enabled) return;

    const endX = e.nativeEvent.pageX;
    const endY = e.nativeEvent.pageY;
    const diffX = endX - startX.current;
    const diffY = endY - startY.current;

    // Validación 1: La distancia horizontal debe superar el umbral
    const horizontalDistanceMet = Math.abs(diffX) > SWIPE_THRESHOLD;

    // Validación 2: El movimiento debe ser predominantemente horizontal
    // (diffX debe ser al menos 2 veces mayor que diffY)
    const isHorizontalGesture = Math.abs(diffX) > Math.abs(diffY) * DIRECTION_FACTOR;

    // Solo ejecutar navegación si pasa ambas validaciones
    if (horizontalDistanceMet && isHorizontalGesture) {
      // Swipe hacia la izquierda (siguiente tab)
      if (diffX < 0 && onSwipeLeft) {
        onSwipeLeft();
      }
      // Swipe hacia la derecha (tab anterior)
      else if (diffX > 0 && onSwipeRight) {
        onSwipeRight();
      }
    }
  };

  if (!children) {
    return <View style={styles.container} />;
  }

  return (
    <View
      style={styles.container}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
