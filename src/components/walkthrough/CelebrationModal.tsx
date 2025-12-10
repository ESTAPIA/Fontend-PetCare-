import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  runOnJS,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface CelebrationModalProps {
  visible: boolean;
  colors: any;
  fonts: any;
}

export const CelebrationModal: React.FC<CelebrationModalProps> = ({
  visible,
  colors,
  fonts,
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const confettiOpacity = useSharedValue(0);
  const iconScale = useSharedValue(0);
  const iconRotation = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      // Entrada del overlay
      opacity.value = withTiming(1, { duration: 300 });

      // Icono explota con rotación
      iconScale.value = withSequence(
        withDelay(200, withSpring(1.3, { damping: 10, stiffness: 100 })),
        withSpring(1, { damping: 15 })
      );

      iconRotation.value = withSequence(
        withDelay(200, withTiming(360, { duration: 600, easing: Easing.out(Easing.cubic) })),
        withTiming(0, { duration: 0 })
      );

      // Card de mensaje
      scale.value = withDelay(
        400,
        withSpring(1, {
          damping: 15,
          stiffness: 150,
        })
      );

      // Confetti
      confettiOpacity.value = withSequence(
        withDelay(300, withTiming(1, { duration: 400 })),
        withDelay(1500, withTiming(0, { duration: 500 }))
      );

      // Auto-cerrar después de 3 segundos
      setTimeout(() => {
        opacity.value = withTiming(0, { duration: 400 });
        scale.value = withTiming(0, { duration: 400 });
      }, 2600);
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const iconStyle = useAnimatedStyle(() => ({
    transform: [
      { scale: iconScale.value },
      { rotate: `${iconRotation.value}deg` },
    ],
  }));

  const cardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const confettiStyle = useAnimatedStyle(() => ({
    opacity: confettiOpacity.value,
  }));

  if (!visible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Overlay */}
      <Animated.View style={[styles.overlay, overlayStyle]} />

      {/* Confetti */}
      <Animated.View style={[styles.confettiContainer, confettiStyle]}>
        {[...Array(20)].map((_, i) => (
          <ConfettiPiece key={i} index={i} />
        ))}
      </Animated.View>

      {/* Icono central */}
      <Animated.View style={[styles.iconContainer, iconStyle]}>
        <Text style={styles.icon}>🎉</Text>
      </Animated.View>

      {/* Card de mensaje */}
      <Animated.View
        style={[
          styles.card,
          { backgroundColor: colors.surface, shadowColor: colors.primary },
          cardStyle,
        ]}
      >
        <Text style={[styles.title, { color: colors.text, fontSize: fonts.heading }]}>
          ¡Excelente!
        </Text>
        <Text style={[styles.message, { color: colors.textSecondary, fontSize: fonts.body }]}>
          Creaste tu primer recordatorio.{'\n'}
          ¡Sigue así! 🚀
        </Text>
      </Animated.View>
    </View>
  );
};

// Componente individual de confetti
const ConfettiPiece: React.FC<{ index: number }> = ({ index }) => {
  const translateY = useSharedValue(-50);
  const translateX = useSharedValue(0);
  const rotate = useSharedValue(0);
  const opacity = useSharedValue(1);

  const colors = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#A8E6CF', '#FF8B94', '#C7CEEA'];
  const color = colors[index % colors.length];

  useEffect(() => {
    const startX = (Math.random() - 0.5) * SCREEN_WIDTH;
    const endY = SCREEN_HEIGHT + 100;
    const drift = (Math.random() - 0.5) * 200;

    translateY.value = withSequence(
      withTiming(endY, { duration: 2000 + Math.random() * 1000, easing: Easing.out(Easing.cubic) })
    );

    translateX.value = withSequence(
      withTiming(startX, { duration: 0 }),
      withTiming(startX + drift, { duration: 2000 + Math.random() * 1000, easing: Easing.inOut(Easing.ease) })
    );

    rotate.value = withTiming(360 * (3 + Math.random() * 2), {
      duration: 2000 + Math.random() * 1000,
      easing: Easing.linear,
    });

    opacity.value = withSequence(
      withDelay(1500, withTiming(0, { duration: 500 }))
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [
      { translateY: translateY.value },
      { translateX: translateX.value },
      { rotate: `${rotate.value}deg` },
    ],
    opacity: opacity.value,
  }));

  return (
    <Animated.View
      style={[
        styles.confetti,
        { backgroundColor: color },
        animatedStyle,
      ]}
    />
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    zIndex: 200,
  },
  confettiContainer: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 201,
  },
  confetti: {
    position: 'absolute',
    top: -10,
    left: SCREEN_WIDTH / 2,
    width: 10,
    height: 10,
    borderRadius: 2,
  },
  iconContainer: {
    position: 'absolute',
    top: SCREEN_HEIGHT / 2 - 150,
    left: SCREEN_WIDTH / 2 - 50,
    width: 100,
    height: 100,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 202,
  },
  icon: {
    fontSize: 80,
  },
  card: {
    position: 'absolute',
    top: SCREEN_HEIGHT / 2 - 20,
    left: 40,
    right: 40,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 15,
    zIndex: 203,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 24,
  },
});
