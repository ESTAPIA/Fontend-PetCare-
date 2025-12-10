import React, { useEffect } from 'react';
import { 
  Modal, 
  View, 
  Text, 
  StyleSheet, 
  TouchableOpacity,
  Dimensions,
  TouchableWithoutFeedback 
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

interface RepeticionModalProps {
  visible: boolean;
  titulo: string;
  repeticion: string;
  fechaFormateada: string;
  onConfirmar: () => void;
  onCancelar: () => void;
  colors: any;
  fonts: any;
}

export const RepeticionModal: React.FC<RepeticionModalProps> = ({
  visible,
  titulo,
  repeticion,
  fechaFormateada,
  onConfirmar,
  onCancelar,
  colors,
  fonts,
}) => {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
      
      setTimeout(() => {
        // ✅ Cambio: withTiming con easing suave en lugar de withSpring
        translateY.value = withTiming(0, {
          duration: 350,
          easing: Easing.out(Easing.cubic),
        });
        opacity.value = withTiming(1, { 
          duration: 300,
          easing: Easing.ease,
        });
      }, 50);
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, {
        duration: 250,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={onCancelar}
      statusBarTranslucent
    >
      <View style={styles.flex}>
        {/* ✅ Cambio: TouchableWithoutFeedback para cerrar al tocar el backdrop */}
        <TouchableWithoutFeedback onPress={onCancelar}>
          <Animated.View style={[styles.overlay, backdropStyle]} />
        </TouchableWithoutFeedback>

        {/* ✅ Cambio: Evitar que el toque en el contenido cierre el modal */}
        <Animated.View 
          style={[
            styles.modalContent, 
            { backgroundColor: colors.surface },
            animatedStyle
          ]}
          onStartShouldSetResponder={() => true}
        >
          {/* Icono de éxito */}
          <View 
            style={[
              styles.iconContainer, 
              { backgroundColor: colors.success + '20' }
            ]}
          >
            <Text style={styles.icon}>✅</Text>
          </View>

          {/* Título */}
          <Text 
            style={[
              styles.title, 
              { 
                fontSize: fonts.heading,
                color: colors.text 
              }
            ]}
          >
            ¡Recordatorio Completado!
          </Text>

          {/* Mensaje */}
          <Text 
            style={[
              styles.message, 
              { 
                fontSize: fonts.body,
                color: colors.textSecondary 
              }
            ]}
          >
            <Text style={{ fontWeight: 'bold', color: colors.text }}>
              "{titulo}"
            </Text>
            {'\n\n'}
            Este recordatorio es <Text style={{ fontWeight: 'bold' }}>
              {repeticion}
            </Text>
            {'\n\n'}
            ¿Deseas crear el siguiente para{'\n'}
            <Text style={{ fontWeight: 'bold', color: colors.primary }}>
              {fechaFormateada}
            </Text>?
          </Text>

          {/* Botones */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.button, 
                styles.cancelButton, 
                { 
                  backgroundColor: colors.background,
                  borderColor: colors.border 
                }
              ]}
              onPress={onCancelar}
            >
              <Text 
                style={[
                  styles.cancelButtonText, 
                  { 
                    fontSize: fonts.body,
                    color: colors.text 
                  }
                ]}
              >
                No, gracias
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={onConfirmar}
            >
              <Text 
                style={[
                  styles.confirmButtonText, 
                  { fontSize: fonts.body }
                ]}
              >
                Sí, crear ✓
              </Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    alignItems: 'center',
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  icon: {
    fontSize: 40,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 24,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  confirmButtonText: {
    fontWeight: '600',
    color: '#FFF',
  },
});
