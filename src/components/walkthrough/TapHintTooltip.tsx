import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface TapHintTooltipProps {
  visible: boolean;
  colors: any;
  fonts?: any;
  message?: string; // ✅ NUEVO: Mensaje personalizable
  position?: 'fab' | 'plan'; // ✅ NUEVO: Posición del tooltip
}

export const TapHintTooltip: React.FC<TapHintTooltipProps> = ({
  visible,
  colors,
  fonts,
  message = '¡Da click aquí!', // ✅ Mensaje por defecto
  position = 'fab',
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const bounceX = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 300 });

      // Rebote horizontal
      bounceX.value = withRepeat(
        withSequence(
          withTiming(10, { duration: 700, easing: Easing.inOut(Easing.ease) }),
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

  const positionStyles =
    position === 'fab' ? styles.tooltipFab : styles.tooltipPlan;

  return (
    <Animated.View
      style={[
        styles.tooltip,
        positionStyles,
        { backgroundColor: colors.primary, shadowColor: colors.primary },
        tooltipStyle,
      ]}
      pointerEvents="none"
    >
      <Text style={styles.tooltipEmoji}>👆</Text>
      <Text style={styles.tooltipText}>{message}</Text>

      <View
        style={[
          styles.arrow,
          styles.arrowRight,
          { borderLeftColor: colors.primary },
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
  tooltipFab: {
    right: 100,
    bottom: 35,
  },
  tooltipPlan: {
    top: 120,
    left: 20,
    right: 20,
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
});
