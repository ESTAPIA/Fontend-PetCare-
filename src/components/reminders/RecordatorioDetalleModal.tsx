import React, { useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  Dimensions,
  Platform
} from 'react-native';
import { GestureDetector, Gesture, GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import { Recordatorio, TipoRecordatorio, Repeticion } from '../../services/reminderService';
// Importa el service
import reminderService from '../../services/reminderService';
const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 150;

interface RecordatorioDetalleModalProps {
  visible: boolean;
  onClose: () => void;
  recordatorio?: Recordatorio | null;
  colors: any;
  fonts: any;
}

const tipoInfo = [
  { value: 'COMPRA', label: 'Compra', icon: '🛒' },
  { value: 'CITA', label: 'Cita', icon: '📅' },
  { value: 'ADMINISTRATIVO', label: 'Administrativo', icon: '📋' },
  { value: 'MEDICAMENTO', label: 'Medicamento', icon: '💊' },
  { value: 'LIMPIEZA', label: 'Limpieza', icon: '🧹' },
  { value: 'OTRO', label: 'Otro', icon: '📝' },
];

const repeticiones = [
  { value: 'NINGUNO', label: 'No repetir' },
  { value: 'DIARIO', label: 'Diario' },
  { value: 'SEMANAL', label: 'Semanal' },
  { value: 'MENSUAL', label: 'Mensual' },
  { value: 'ANUAL', label: 'Anual' },
];

export const RecordatorioDetalleModal = ({
  visible,
  onClose,
  recordatorio,
  colors,
  fonts
}: RecordatorioDetalleModalProps) => {
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
      setTimeout(() => {
        translateY.value = withSpring(0, {
          damping: 30,
          stiffness: 300,
          mass: 0.8,
        });
        opacity.value = withTiming(1, { duration: 250 });
      }, 50);
    } else {
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
    }
  }, [visible]);

  const handleClose = () => {
    translateY.value = withTiming(SCREEN_HEIGHT, {
      duration: 250,
      easing: Easing.in(Easing.ease),
    });
    opacity.value = withTiming(0, { duration: 250 });
    setTimeout(() => {
      onClose();
    }, 250);
  };

  const panGesture = Gesture.Pan()
    .minDistance(0)
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      } else if (event.translationY < 0) {
        translateY.value = event.translationY * 0.2;
      }
    })
    .onEnd(() => {
      if (translateY.value > DISMISS_THRESHOLD) {
        translateY.value = withTiming(SCREEN_HEIGHT, {
          duration: 300,
          easing: Easing.out(Easing.ease),
        }, (finished) => {
          if (finished) runOnJS(handleClose)();
        });
        opacity.value = withTiming(0, { duration: 300 });
      } else {
        translateY.value = withSpring(0, {
          damping: 25,
          stiffness: 400,
          mass: 0.5,
        });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));
  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  if (!recordatorio) return null;
  const tipoData = tipoInfo.find(t => t.value === recordatorio.tipo) || tipoInfo[5];
  const repeticionData = repeticiones.find(r => r.value === recordatorio.repetir) || repeticiones[0];

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={styles.flex}>
        <View style={styles.flex}>
          <Animated.View style={[styles.modalOverlay, backdropStyle]}>
            <TouchableOpacity
              style={styles.flex}
              activeOpacity={1}
              onPress={handleClose}
            />
          </Animated.View>

          <Animated.View style={[styles.modalContent, { backgroundColor: colors.surface }, animatedStyle]}>
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.dragIndicatorContainer}>
                <View style={[styles.dragIndicator, { backgroundColor: colors.border }]} />
                <Text style={[styles.dragHint, { color: colors.textSecondary }]}>Desliza para cerrar</Text>
              </Animated.View>
            </GestureDetector>

            {/* ✅ Header SIN botón X */}
            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}> 
              <Text style={[styles.modalTitle, { fontSize: fonts.heading, color: colors.text }]}>
                Detalle del Recordatorio
              </Text>
            </View>

            <Animated.ScrollView style={styles.modalBody} showsVerticalScrollIndicator={true} bounces={true}>
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>Título</Text>
                <View style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border }]}> 
                  <Text style={{ color: colors.text }}>{recordatorio.titulo}</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>Descripción</Text>
                <View style={[styles.textArea, { backgroundColor: colors.background, borderColor: colors.border }]}> 
                  <Text style={{ color: colors.text }}>{recordatorio.descripcion || '—'}</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>Tipo</Text>
                <View style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, flexDirection:'row', alignItems:'center', gap:8 }]}> 
                  <Text style={styles.iconTipo}>{tipoData.icon}</Text>
                  <Text style={{ color: colors.text }}>{tipoData.label}</Text>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>Fecha y hora</Text>
                <View style={styles.rowGap8}>
                  <View style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border }]}> 
                    <Text style={{ color: colors.text }}>📅 {reminderService.formatDateForDisplay(recordatorio.fechaHora)}</Text>
                  </View>
                  <View style={[styles.input, { marginTop:8, backgroundColor: colors.background, borderColor: colors.border }]}> 
                    <Text style={{ color: colors.text }}>🕐 {new Date(recordatorio.fechaHora).toLocaleTimeString('es-ES', { hour:'2-digit', minute:'2-digit' })}</Text>
                  </View>
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>Repetición</Text>
                <View style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border }]}> 
                  <Text style={{ color: colors.text }}>{repeticionData.label}</Text>
                </View>
              </View>
            </Animated.ScrollView>

            <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>  
              <TouchableOpacity style={[styles.cancelButton, { borderColor: colors.border }]} onPress={handleClose}>
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cerrar</Text>
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '90%',
  },
  dragIndicatorContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    minHeight: 50,
    justifyContent: 'center',
  },
  dragIndicator: {
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: 4,
  },
  dragHint: {
    fontSize: 11,
    opacity: 0.6,
  },
  modalHeader: {
    // ✅ Ya no tiene justifyContent: 'space-between' porque solo hay el título
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  modalTitle: {
    fontWeight: 'bold',
  },
  modalBody: {
    padding: 20,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  iconTipo: {
    fontSize: 20,
    marginRight: 6,
  },
  rowGap8: {
    gap: 8,
  },
  modalFooter: {
    flexDirection: 'row',
    padding: 20,
    gap: 12,
    borderTopWidth: 1,
  },
  cancelButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
