// src/components/plans/RecordatorioPlanFormModal.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TextInput,
  TouchableOpacity,
  Platform,
  Dimensions,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { 
  GestureDetector, 
  Gesture,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  useAnimatedScrollHandler,
  Easing,
} from 'react-native-reanimated';
import planService, { RecordatorioPlan, TipoRecordatorio, Repeticion } from '../../services/planService';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 150;

interface RecordatorioPlanFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (recordatorio: any) => void;
  recordatorio?: RecordatorioPlan | null;
  errorMessage?: string;
  colors: any;
  fonts: any;
}

const TIPOS: { label: string; value: TipoRecordatorio; icon: string }[] = [
  { label: 'Compra', value: 'COMPRA', icon: '🛒' },
  { label: 'Cita', value: 'CITA', icon: '📅' },
  { label: 'Administrativo', value: 'ADMINISTRATIVO', icon: '📋' },
  { label: 'Medicamento', value: 'MEDICAMENTO', icon: '💊' },
  { label: 'Limpieza', value: 'LIMPIEZA', icon: '🧹' },
  { label: 'Otro', value: 'OTRO', icon: '📝' },
];

const REPETICIONES: { label: string; value: Repeticion }[] = [
  { label: 'No repetir', value: 'NINGUNO' },
  { label: 'Diariamente', value: 'DIARIO' },
  { label: 'Semanalmente', value: 'SEMANAL' },
  { label: 'Mensualmente', value: 'MENSUAL' },
  { label: 'Anualmente', value: 'ANUAL' },
];

export const RecordatorioPlanFormModal: React.FC<RecordatorioPlanFormModalProps> = ({
  visible,
  onClose,
  onSubmit,
  recordatorio,
  errorMessage,
  colors,
  fonts,
}) => {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  // ✅ MODIFICADO: Inicializar con 10 minutos en el futuro
  const [fechaHora, setFechaHora] = useState(() => {
    const ahora = new Date();
    ahora.setMinutes(ahora.getMinutes() + 10);
    return ahora;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [tipo, setTipo] = useState<TipoRecordatorio>('OTRO');
  const [repetir, setRepetir] = useState<Repeticion>('NINGUNO');
  const [notas, setNotas] = useState('');
  const [errorTitulo, setErrorTitulo] = useState<string>('');
  const [mostrarAdvertenciaFecha, setMostrarAdvertenciaFecha] = useState(false);
  
  const scrollViewRef = useRef<any>(null);
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);
  const scrollOffset = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const scrollViewHeight = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      if (recordatorio) {
        setTitulo(recordatorio.titulo);
        setDescripcion(recordatorio.descripcion || '');
        setFechaHora(new Date(recordatorio.fechaHora));
        setTipo(recordatorio.tipo as TipoRecordatorio);
        setRepetir(recordatorio.repetir as Repeticion);
        setNotas(recordatorio.notas || '');
      } else {
        resetForm();
      }
      setErrorTitulo('');
      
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
      scrollOffset.value = 0;
      contentHeight.value = 0;
      scrollViewHeight.value = 0;
    }
  }, [visible, recordatorio]);

  useEffect(() => {
    if (errorMessage && visible) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
    }
  }, [errorMessage, visible]);

  // ✅ NUEVO: Validar fecha y hora en tiempo real
  useEffect(() => {
    if (!recordatorio?.idRecordatorioPlan) {
      const ahora = new Date();
      setMostrarAdvertenciaFecha(fechaHora <= ahora);
    } else {
      setMostrarAdvertenciaFecha(false);
    }
  }, [fechaHora, recordatorio]);

  const resetForm = () => {
    setTitulo('');
    setDescripcion('');
    // ✅ MODIFICADO: Al resetear, también 10 minutos en el futuro
    const ahora = new Date();
    ahora.setMinutes(ahora.getMinutes() + 10);
    setFechaHora(ahora);
    setTipo('OTRO');
    setRepetir('NINGUNO');
    setNotas('');
    setErrorTitulo('');
  };

  const handleDateChange = (_event: any, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const nuevaFecha = new Date(fechaHora);
      nuevaFecha.setFullYear(selectedDate.getFullYear());
      nuevaFecha.setMonth(selectedDate.getMonth());
      nuevaFecha.setDate(selectedDate.getDate());
      setFechaHora(nuevaFecha);
      
      // ✅ Validar inmediatamente
      if (!recordatorio?.idRecordatorioPlan) {
        const ahora = new Date();
        setMostrarAdvertenciaFecha(nuevaFecha <= ahora);
      }
    }
  };

  const handleTimeChange = (_event: any, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const nuevaFecha = new Date(fechaHora);
      nuevaFecha.setHours(selectedTime.getHours());
      nuevaFecha.setMinutes(selectedTime.getMinutes());
      setFechaHora(nuevaFecha);
      
      // ✅ Validar inmediatamente
      if (!recordatorio?.idRecordatorioPlan) {
        const ahora = new Date();
        setMostrarAdvertenciaFecha(nuevaFecha <= ahora);
      }
    }
  };

  const handleTituloChange = (text: string) => {
    setTitulo(text);
    if (errorTitulo) {
      setErrorTitulo('');
    }
  };

  const handleSubmit = () => {
    setErrorTitulo('');

    if (!titulo.trim()) {
      setErrorTitulo('El título es obligatorio');
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
      return;
    }

    // ✅ Validar fecha al enviar (solo para crear, no para editar)
    if (!recordatorio?.idRecordatorioPlan && mostrarAdvertenciaFecha) {
      setErrorTitulo('No puedes crear recordatorios en el pasado');
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
      return;
    }

    const recordatorioData = {
      ...(recordatorio && { idRecordatorioPlan: recordatorio.idRecordatorioPlan }),
      titulo: titulo.trim(),
      descripcion: descripcion.trim(),
      fechaHora: fechaHora.toISOString(),
      tipo,
      repetir,
      notas: notas.trim(),
    };

    onSubmit(recordatorioData);
  };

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

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollOffset.value = event.contentOffset.y;
      contentHeight.value = event.contentSize.height;
      scrollViewHeight.value = event.layoutMeasurement.height;
    },
  });

  const isAtBottom = () => {
    'worklet';
    const paddingBottom = 20;
    return (
      scrollViewHeight.value + scrollOffset.value >= 
      contentHeight.value - paddingBottom
    );
  };

  const panGesture = Gesture.Pan()
    .minDistance(0)
    .onUpdate((event) => {
      const canDrag = scrollOffset.value <= 0 || isAtBottom();
      
      if (canDrag && event.translationY > 0) {
        translateY.value = event.translationY;
      } else if (canDrag && event.translationY < 0) {
        translateY.value = event.translationY * 0.2;
      }
    })
    .onEnd(() => {
      if (translateY.value > DISMISS_THRESHOLD) {
        translateY.value = withTiming(SCREEN_HEIGHT, {
          duration: 300,
          easing: Easing.out(Easing.ease),
        }, (finished) => {
          if (finished) {
            runOnJS(handleClose)();
          }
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
                <Text style={[styles.dragHint, { color: colors.textSecondary }]}>
                  Desliza para cerrar
                </Text>
              </Animated.View>
            </GestureDetector>

            <View style={[styles.modalHeader, { borderBottomColor: colors.border }]}>
              <Text style={[styles.modalTitle, { fontSize: fonts.heading, color: colors.text }]}>
                {recordatorio ? 'Editar Recordatorio' : 'Nuevo Recordatorio'}
              </Text>
            </View>

            <Animated.ScrollView 
              ref={scrollViewRef}
              style={styles.modalBody}
              showsVerticalScrollIndicator={true}
              bounces={true}
              onScroll={scrollHandler}
              scrollEventThrottle={16}
              keyboardShouldPersistTaps="handled"
            >
              {/* Título */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Título *
                </Text>
                <TextInput
                  style={[
                    styles.input,
                    { 
                      color: colors.text, 
                      borderColor: (errorTitulo || errorMessage) ? '#ef4444' : colors.border,
                      backgroundColor: colors.background,
                    }
                  ]}
                  placeholder="Ej: Vacuna anual"
                  placeholderTextColor={colors.textSecondary}
                  value={titulo}
                  onChangeText={handleTituloChange}
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
                    }, 100);
                  }}
                />
                {(errorMessage || errorTitulo) ? (
                  <Text style={[styles.errorText, { color: '#ef4444' }]}>
                    {errorMessage || errorTitulo}
                  </Text>
                ) : null}
              </View>

              {/* Descripción */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Descripción (opcional)
                </Text>
                <TextInput
                  style={[styles.textArea, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                  placeholder="Añade más detalles..."
                  placeholderTextColor={colors.textSecondary}
                  value={descripcion}
                  onChangeText={setDescripcion}
                  multiline
                  numberOfLines={3}
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollTo({ y: 100, animated: true });
                    }, 100);
                  }}
                />
              </View>

              {/* Tipo */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Tipo
                </Text>
                <View style={styles.optionsGrid}>
                  {TIPOS.map((tipoItem) => (
                    <TouchableOpacity
                      key={tipoItem.value}
                      style={[
                        styles.optionButton,
                        {
                          backgroundColor: colors.background,
                          borderColor: tipo === tipoItem.value ? colors.primary : colors.border
                        },
                        tipo === tipoItem.value && { borderWidth: 2 }
                      ]}
                      onPress={() => setTipo(tipoItem.value)}
                    >
                      <Text style={styles.optionIcon}>{tipoItem.icon}</Text>
                      <Text style={[styles.optionLabel, { 
                        color: tipo === tipoItem.value ? colors.primary : colors.text 
                      }]}>
                        {tipoItem.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* Fecha y Hora */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Fecha y Hora *
                </Text>
                <View style={styles.dateTimeContainer}>
                  <TouchableOpacity
                    style={[styles.dateTimeButton, { 
                      backgroundColor: colors.background,
                      borderColor: mostrarAdvertenciaFecha ? '#EF4444' : colors.border,
                    }]}
                    onPress={() => setShowDatePicker(true)}
                  >
                    <Text style={{ color: colors.text }}>
                      📅 {fechaHora.toLocaleDateString('es-ES')}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.dateTimeButton, { 
                      backgroundColor: colors.background,
                      borderColor: mostrarAdvertenciaFecha ? '#EF4444' : colors.border,
                    }]}
                    onPress={() => setShowTimePicker(true)}
                  >
                    <Text style={{ color: colors.text }}>
                      🕐 {fechaHora.toLocaleTimeString('es-ES', { 
                        hour: '2-digit', 
                        minute: '2-digit' 
                      })}
                    </Text>
                  </TouchableOpacity>
                </View>
                
                {/* ✅ Advertencia de fecha pasada */}
                {mostrarAdvertenciaFecha && !recordatorio?.idRecordatorioPlan && (
                  <View style={styles.warningContainer}>
                    <Text style={styles.warningIcon}>⚠️</Text>
                    <Text style={styles.warningText}>
                      Esta fecha y hora ya pasaron. Por favor selecciona una fecha futura.
                    </Text>
                  </View>
                )}
              </View>

              {/* Repetir */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Repetir
                </Text>
                <View style={styles.repeticionContainer}>
                  {REPETICIONES.map((rep) => (
                    <TouchableOpacity
                      key={rep.value}
                      style={[
                        styles.repeticionButton,
                        {
                          backgroundColor: colors.background,
                          borderColor: repetir === rep.value ? colors.primary : colors.border
                        },
                        repetir === rep.value && { 
                          backgroundColor: colors.primary + '20',
                          borderWidth: 2 
                        }
                      ]}
                      onPress={() => setRepetir(rep.value)}
                    >
                      <Text style={[styles.repeticionLabel, { 
                        color: repetir === rep.value ? colors.primary : colors.text 
                      }]}>
                        {rep.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

              {/* ✅ Notas adicionales (al final) */}
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Notas adicionales (opcional)
                </Text>
                <TextInput
                  style={[styles.textArea, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                  placeholder="Notas extra..."
                  placeholderTextColor={colors.textSecondary}
                  value={notas}
                  onChangeText={setNotas}
                  multiline
                  numberOfLines={3}
                />
              </View>
            </Animated.ScrollView>

            {/* Footer */}
            <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.cancelButton, { borderColor: colors.border }]}
                onPress={handleClose}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.submitButton, { 
                  backgroundColor: (titulo.trim() && !mostrarAdvertenciaFecha) ? colors.primary : colors.border 
                }]}
                onPress={handleSubmit}
                disabled={!titulo.trim() || mostrarAdvertenciaFecha}
              >
                <Text style={styles.submitButtonText}>
                  {recordatorio ? 'Actualizar' : 'Crear'}
                </Text>
              </TouchableOpacity>
            </View>

            {/* DateTimePickers */}
            {showDatePicker && (
              <DateTimePicker
                value={fechaHora}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
            {showTimePicker && (
              <DateTimePicker
                value={fechaHora}
                mode="time"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={handleTimeChange}
              />
            )}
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
    maxHeight: '75%',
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
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 6,
    marginLeft: 4,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionButton: {
    width: '31%',
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  optionIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  optionLabel: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateTimeContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  dateTimeButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  warningContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    padding: 10,
    backgroundColor: '#FEE2E2',
    borderRadius: 6,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  warningIcon: {
    fontSize: 16,
    marginRight: 8,
  },
  warningText: {
    flex: 1,
    fontSize: 13,
    color: '#DC2626',
    fontWeight: '500',
  },
  repeticionContainer: {
    gap: 8,
  },
  repeticionButton: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    alignItems: 'center',
  },
  repeticionLabel: {
    fontSize: 14,
    fontWeight: '600',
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
  submitButton: {
    flex: 1,
    borderRadius: 8,
    padding: 14,
    alignItems: 'center',
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFF',
  },
});
