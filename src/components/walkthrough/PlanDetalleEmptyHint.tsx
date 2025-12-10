import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface PlanDetalleEmptyHintProps {
  visible: boolean;
  colors: any;
  fonts: any;
  onDismiss?: () => void; // ✅ NUEVO: Callback para cerrar
}

export const PlanDetalleEmptyHint: React.FC<PlanDetalleEmptyHintProps> = ({
  visible,
  colors,
  fonts,
  onDismiss,
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);
  const bounceY = useSharedValue(0);
  const pulseScale = useSharedValue(1);

  useEffect(() => {
    if (visible) {
      // Overlay de fondo
      overlayOpacity.value = withTiming(1, { duration: 300 });

      // Entrada del card
      scale.value = withSpring(1, {
        damping: 15,
        stiffness: 150,
      });
      opacity.value = withTiming(1, { duration: 400 });

      // Rebote vertical del emoji
      bounceY.value = withRepeat(
        withSequence(
          withTiming(-8, { duration: 700, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 700, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );

      // Pulso del contenedor
      pulseScale.value = withRepeat(
        withSequence(
          withTiming(1.03, { duration: 1200 }),
          withTiming(1, { duration: 1200 })
        ),
        -1,
        false
      );
    } else {
      overlayOpacity.value = withTiming(0, { duration: 200 });
      scale.value = withTiming(0, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const containerStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value * pulseScale.value }],
    opacity: opacity.value,
  }));

  const emojiStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: bounceY.value }],
  }));

  if (!visible) return null;

  return (
    <>
      {/* ✅ Overlay de fondo oscuro */}
      <Animated.View
        style={[styles.overlay, overlayStyle]}
        pointerEvents="none"
      />

      {/* ✅ Card flotante centrado */}
      <Animated.View
        style={[
          styles.floatingContainer,
          { backgroundColor: colors.surface, borderColor: colors.primary, shadowColor: colors.primary },
          containerStyle,
        ]}
      >
        {/* ✅ Botón de cerrar (X) */}
        {onDismiss && (
          <TouchableOpacity
            style={styles.closeButton}
            onPress={onDismiss}
          >
            <Text style={[styles.closeButtonText, { color: colors.textSecondary }]}>✕</Text>
          </TouchableOpacity>
        )}

        {/* Emoji animado */}
        <Animated.Text style={[styles.emoji, emojiStyle]}>
          ➕
        </Animated.Text>

        {/* Título */}
        <Text style={[styles.title, { color: colors.text, fontSize: fonts.heading }]}>
          ¡Crea recordatorios personalizados!
        </Text>

        {/* Mensaje */}
        <Text style={[styles.message, { color: colors.textSecondary, fontSize: fonts.body }]}>
          Puedes agregar varios recordatorios para tu mascota: vacunas, citas veterinarias, medicamentos, baños y más.
        </Text>

        {/* Indicador visual del botón + */}
        <View style={[styles.fabHint, { backgroundColor: colors.primary + '20', borderColor: colors.primary }]}>
          <View style={[styles.fabIconMock, { backgroundColor: colors.primary }]}>
            <Text style={styles.fabIconText}>+</Text>
          </View>
          <Text style={[styles.fabHintText, { color: colors.primary }]}>
            👆 Toca el botón <Text style={{ fontWeight: 'bold' }}>+</Text> para empezar
          </Text>
        </View>

        {/* Decoración de fondo */}
        <View style={[styles.decorCircle, styles.decorCircle1, { backgroundColor: colors.primary + '10' }]} />
        <View style={[styles.decorCircle, styles.decorCircle2, { backgroundColor: colors.primaryLight + '15' }]} />
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 100, // ✅ Por encima de todo
  },
  floatingContainer: {
    position: 'absolute',
    top: SCREEN_HEIGHT / 2 - 200, // ✅ Centrado verticalmente
    left: 20,
    right: 20,
    borderRadius: 20,
    borderWidth: 2,
    padding: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 20, // ✅ Elevación máxima
    zIndex: 101, // ✅ Por encima del overlay
    overflow: 'hidden',
  },
  closeButton: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 8,
    zIndex: 10,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  emoji: {
    fontSize: 50,
    marginBottom: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 20,
  },
  fabHint: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  fabIconMock: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  fabIconText: {
    fontSize: 24,
    color: '#FFF',
    fontWeight: 'bold',
  },
  fabHintText: {
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  decorCircle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
    zIndex: -1,
  },
  decorCircle1: {
    top: -30,
    right: -30,
  },
  decorCircle2: {
    bottom: -40,
    left: -40,
    width: 120,
    height: 120,
    borderRadius: 60,
  },
});
