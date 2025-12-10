import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PlanesIntroModalProps {
  visible: boolean;
  onContinue: () => void;
  colors: any;
  fonts: any;
}

export const PlanesIntroModal: React.FC<PlanesIntroModalProps> = ({
  visible,
  onContinue,
  colors,
  fonts,
}) => {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      overlayOpacity.value = withTiming(1, { duration: 300 });
      scale.value = withSpring(1, { damping: 15, stiffness: 150 });
      opacity.value = withTiming(1, { duration: 400 });
    } else {
      // ✅ ANIMACIÓN DE SALIDA
      overlayOpacity.value = withTiming(0, { duration: 200 });
      scale.value = withTiming(0, { duration: 200 });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value,
  }));

  const modalStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  if (!visible) return null; // ✅ IMPORTANTE: No renderizar si no es visible

  return (
    <>
      {/* Overlay */}
      <Animated.View style={[styles.overlay, overlayStyle]} pointerEvents="none" />

      {/* Modal */}
      <Animated.View
        style={[
          styles.modal,
          { backgroundColor: colors.surface, shadowColor: colors.primary },
          modalStyle,
        ]}
      >
        {/* Icono */}
        <Text style={styles.icon}>📋</Text>

        {/* Título */}
        <Text style={[styles.title, { color: colors.text, fontSize: fonts.heading }]}>
          ¿Qué son los Planes?
        </Text>

        {/* Descripción */}
        <View style={styles.descriptionContainer}>
          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>✅</Text>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              <Text style={{ fontWeight: 'bold', color: colors.text }}>Organiza</Text> recordatorios relacionados en un solo lugar
            </Text>
          </View>

          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>🐾</Text>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              Cada plan está <Text style={{ fontWeight: 'bold', color: colors.text }}>asociado a UNA mascota</Text>
            </Text>
          </View>

          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>📊</Text>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              Visualiza el <Text style={{ fontWeight: 'bold', color: colors.text }}>progreso</Text> de cada plan
            </Text>
          </View>

          <View style={styles.featureRow}>
            <Text style={styles.featureIcon}>💡</Text>
            <Text style={[styles.featureText, { color: colors.textSecondary }]}>
              <Text style={{ fontWeight: 'bold', color: colors.text }}>Ejemplo:</Text> "Vacunación 2025", "Cuidados Mensuales"
            </Text>
          </View>
        </View>

        {/* Botón */}
        <TouchableOpacity
          style={[styles.button, { backgroundColor: colors.primary }]}
          onPress={onContinue}
        >
          <Text style={styles.buttonText}>¡Entendido! Crear mi primer plan →</Text>
        </TouchableOpacity>
      </Animated.View>
    </>
  );
};

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    zIndex: 200,
  },
  modal: {
    position: 'absolute',
    top: '20%',
    left: 20,
    right: 20,
    maxWidth: SCREEN_WIDTH - 40,
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 20,
    zIndex: 201,
  },
  icon: {
    fontSize: 60,
    marginBottom: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  descriptionContainer: {
    width: '100%',
    gap: 16,
    marginBottom: 24,
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  featureIcon: {
    fontSize: 20,
  },
  featureText: {
    flex: 1,
    fontSize: 15,
    lineHeight: 22,
  },
  button: {
    width: '100%',
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFF',
  },
});
