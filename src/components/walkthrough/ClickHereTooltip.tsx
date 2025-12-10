import React, { useEffect } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

interface ClickHereTooltipProps {
  visible: boolean;
  colors: any;
  position?: 'left' | 'top'; // Posición relativa al botón
}

export const ClickHereTooltip: React.FC<ClickHereTooltipProps> = ({
  visible,
  colors,
  position = 'left',
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const bounceX = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      // Entrada
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 300 });

      // Rebote horizontal (apuntando al botón)
      bounceX.value = withRepeat(
        withSequence(
          withTiming(position === 'left' ? 10 : 0, { duration: 700, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 700, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      // Pulso
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.1, { duration: 800 }),
          withTiming(1, { duration: 800 })
        ),
        -1,
        false
      );
    } else {
      scale.value = withTiming(0, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const tooltipStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: scale.value * pulseScale.value },
      { translateX: bounceX.value },
    ],
    opacity: opacity.value,
  }));

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.tooltip,
        position === 'left' ? styles.tooltipLeft : styles.tooltipTop,
        { backgroundColor: colors.primary, shadowColor: colors.primary },
        tooltipStyle,
      ]}
      pointerEvents="none"
    >
      <Text style={styles.tooltipEmoji}>👆</Text>
      <Text style={styles.tooltipText}>¡Da click aquí!</Text>
      
      {/* Flecha apuntando al botón */}
      <View 
        style={[
          styles.arrow, 
          position === 'left' ? styles.arrowRight : styles.arrowBottom,
          { borderLeftColor: position === 'left' ? colors.primary : 'transparent' },
          { borderTopColor: position === 'top' ? colors.primary : 'transparent' },
        ]} 
      />
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  tooltip: {
    position: 'absolute',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 10,
    zIndex: 150,
  },
  tooltipLeft: {
    right: 100, // A la izquierda del FAB
    bottom: 35,
  },
  tooltipTop: {
    right: 20,
    bottom: 100, // Arriba del FAB
  },
  tooltipEmoji: {
    fontSize: 24,
  },
  tooltipText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#FFF',
  },
  arrow: {
    position: 'absolute',
    width: 0,
    height: 0,
  },
  arrowRight: {
    right: -10,
    borderLeftWidth: 12,
    borderTopWidth: 8,
    borderBottomWidth: 8,
    borderTopColor: 'transparent',
    borderBottomColor: 'transparent',
  },
  arrowBottom: {
    bottom: -10,
    left: '50%',
    marginLeft: -6,
    borderTopWidth: 12,
    borderLeftWidth: 8,
    borderRightWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
  },
});
