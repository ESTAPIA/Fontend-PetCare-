import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  TouchableOpacity, 
  TextInput,
  Platform,
  Dimensions
} from 'react-native';
import DateTimePicker, { DateTimePickerEvent } from '@react-native-community/datetimepicker';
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
import { Recordatorio, TipoRecordatorio, Repeticion } from '../../services/reminderService';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 150;

interface RecordatorioFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (recordatorio: Recordatorio) => void;
  recordatorio?: Recordatorio | null;
  errorMessage?: string;  // ✅ NUEVO: Recibir error desde el padre
  colors: any;
  fonts: any;
}

export const RecordatorioFormModal = ({ 
  visible, 
  onClose, 
  onSubmit, 
  recordatorio,
  errorMessage,
  colors,
  fonts 
}: RecordatorioFormModalProps) => {
  const [titulo, setTitulo] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [tipo, setTipo] = useState<TipoRecordatorio>('OTRO');
  const [repetir, setRepetir] = useState<Repeticion>('NINGUNO');
  // ✅ MODIFICADO: Inicializar con 10 minutos en el futuro
  const [fechaHora, setFechaHora] = useState(() => {
    const ahora = new Date();
    ahora.setMinutes(ahora.getMinutes() + 10);
    return ahora;
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [mostrarAdvertenciaFecha, setMostrarAdvertenciaFecha] = useState(false);
  const [errorTitulo, setErrorTitulo] = useState<string>('');  // ✅ NUEVO: Error local

  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);
  const scrollOffset = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const scrollViewHeight = useSharedValue(0);
  const scrollViewRef = useRef<any>(null);

  useEffect(() => {
    if (recordatorio) {
      setTitulo(recordatorio.titulo);
      setDescripcion(recordatorio.descripcion || '');
      setTipo(recordatorio.tipo || 'OTRO');
      setRepetir(recordatorio.repetir || 'NINGUNO');
      setFechaHora(new Date(recordatorio.fechaHora));
    } else {
      resetForm();
    }
    setErrorTitulo('');  // ✅ Limpiar error al abrir
  }, [recordatorio]);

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
      scrollOffset.value = 0;
      contentHeight.value = 0;
      scrollViewHeight.value = 0;
    }
  }, [visible]);

  useEffect(() => {
    if (!recordatorio?.idRecordatorio) {
      const ahora = new Date();
      setMostrarAdvertenciaFecha(fechaHora <= ahora);
    } else {
      setMostrarAdvertenciaFecha(false);
    }
  }, [fechaHora, recordatorio]);
  // ✅ NUEVO: Agregar AQUÍ, después de los otros useEffect
  useEffect(() => {
    if (errorMessage && visible) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
    }
  }, [errorMessage, visible]);

  const resetForm = () => {
    setTitulo('');
    setDescripcion('');
    setTipo('OTRO');
    setRepetir('NINGUNO');
    // ✅ MODIFICADO: Al resetear, también 10 minutos en el futuro
    const ahora = new Date();
    ahora.setMinutes(ahora.getMinutes() + 10);
    setFechaHora(ahora);
    setErrorTitulo('');
  };

  // ✅ Limpiar error cuando el usuario escribe
  const handleTituloChange = (text: string) => {
    setTitulo(text);
    if (errorTitulo) {
      setErrorTitulo('');
    }
  };

  const handleSubmit = () => {
    // ✅ Limpiar errores previos
    setErrorTitulo('');

    if (!titulo.trim()) {
      setErrorTitulo('El título es obligatorio');
      // ✅ NUEVO: Scroll automático al campo con error
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
      return;
    }

    if (!recordatorio?.idRecordatorio && mostrarAdvertenciaFecha) {
      setErrorTitulo('No puedes crear recordatorios en el pasado');
      // ✅ NUEVO: Scroll automático al campo con error
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
      return;
    }

    const nuevoRecordatorio: Recordatorio = {
      ...(recordatorio?.idRecordatorio && { idRecordatorio: recordatorio.idRecordatorio }),
      titulo: titulo.trim(),
      descripcion: descripcion.trim() || undefined,
      tipo,
      repetir,
      fechaHora: fechaHora.toISOString(),
    };

    onSubmit(nuevoRecordatorio);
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

  const handleDateChange = (_event: DateTimePickerEvent, selectedDate?: Date) => {
    setShowDatePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const nuevaFecha = new Date(fechaHora);
      nuevaFecha.setFullYear(selectedDate.getFullYear());
      nuevaFecha.setMonth(selectedDate.getMonth());
      nuevaFecha.setDate(selectedDate.getDate());
      setFechaHora(nuevaFecha);
      
      if (!recordatorio?.idRecordatorio) {
        const ahora = new Date();
        setMostrarAdvertenciaFecha(nuevaFecha <= ahora);
      }
    }
  };

  const handleTimeChange = (_event: DateTimePickerEvent, selectedTime?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedTime) {
      const nuevaFecha = new Date(fechaHora);
      nuevaFecha.setHours(selectedTime.getHours());
      nuevaFecha.setMinutes(selectedTime.getMinutes());
      setFechaHora(nuevaFecha);
      
      if (!recordatorio?.idRecordatorio) {
        const ahora = new Date();
        setMostrarAdvertenciaFecha(nuevaFecha <= ahora);
      }
    }
  };

  const tipos: { value: TipoRecordatorio; label: string; icon: string }[] = [
    { value: 'COMPRA', label: 'Compra', icon: '🛒' },
    { value: 'CITA', label: 'Cita', icon: '📅' },
    { value: 'ADMINISTRATIVO', label: 'Administrativo', icon: '📋' },
    { value: 'MEDICAMENTO', label: 'Medicamento', icon: '💊' },
    { value: 'LIMPIEZA', label: 'Limpieza', icon: '🧹' },
    { value: 'OTRO', label: 'Otro', icon: '📝' },
  ];

  const repeticiones: { value: Repeticion; label: string }[] = [
    { value: 'NINGUNO', label: 'No repetir' },
    { value: 'DIARIO', label: 'Diario' },
    { value: 'SEMANAL', label: 'Semanal' },
    { value: 'MENSUAL', label: 'Mensual' },
    { value: 'ANUAL', label: 'Anual' },
  ];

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
              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Título *
                </Text>
                <TextInput
                  style={[styles.input, { 
                    backgroundColor: colors.background, 
                    borderColor: (errorTitulo || errorMessage) ? '#ef4444' : colors.border,  // ✅ Rojo si hay error
                    color: colors.text 
                  }]}
                  value={titulo}
                  onChangeText={handleTituloChange}  // ✅ Usar nueva función
                  placeholder="Ej: Comprar comida para mascotas"
                  placeholderTextColor={colors.textSecondary}
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
                    }, 100);
                  }}
                />
                {/* ✅ Mostrar errorMessage desde el padre o errorTitulo local */}
                {(errorMessage || errorTitulo) ? (
                  <Text style={[styles.errorText, { color: '#ef4444' }]}>
                    {errorMessage || errorTitulo}
                  </Text>
                ) : null}
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Descripción (opcional)
                </Text>
                <TextInput
                  style={[styles.textArea, { 
                    backgroundColor: colors.background, 
                    borderColor: colors.border,
                    color: colors.text 
                  }]}
                  value={descripcion}
                  onChangeText={setDescripcion}
                  placeholder="Añade más detalles..."
                  placeholderTextColor={colors.textSecondary}
                  multiline
                  numberOfLines={3}
                  onFocus={() => {
                    setTimeout(() => {
                      scrollViewRef.current?.scrollTo({ y: 100, animated: true });
                    }, 100);
                  }}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Tipo
                </Text>
                <View style={styles.optionsGrid}>
                  {tipos.map((t) => (
                    <TouchableOpacity
                      key={t.value}
                      style={[
                        styles.optionButton,
                        { 
                          backgroundColor: colors.background,
                          borderColor: tipo === t.value ? colors.primary : colors.border
                        },
                        tipo === t.value && { borderWidth: 2 }
                      ]}
                      onPress={() => setTipo(t.value)}
                    >
                      <Text style={styles.optionIcon}>{t.icon}</Text>
                      <Text style={[styles.optionLabel, { 
                        color: tipo === t.value ? colors.primary : colors.text 
                      }]}>
                        {t.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>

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
                
                {mostrarAdvertenciaFecha && !recordatorio?.idRecordatorio && (
                  <View style={styles.warningContainer}>
                    <Text style={styles.warningIcon}>⚠️</Text>
                    <Text style={styles.warningText}>
                      Esta fecha y hora ya pasaron. Por favor selecciona una fecha futura.
                    </Text>
                  </View>
                )}
              </View>

              <View style={styles.formGroup}>
                <Text style={[styles.label, { fontSize: fonts.body, color: colors.text }]}>
                  Repetir
                </Text>
                <View style={styles.repeticionContainer}>
                  {repeticiones.map((r) => (
                    <TouchableOpacity
                      key={r.value}
                      style={[
                        styles.repeticionButton,
                        { 
                          backgroundColor: colors.background,
                          borderColor: repetir === r.value ? colors.primary : colors.border
                        },
                        repetir === r.value && { 
                          backgroundColor: colors.primary + '20',
                          borderWidth: 2 
                        }
                      ]}
                      onPress={() => setRepetir(r.value)}
                    >
                      <Text style={[styles.repeticionLabel, { 
                        color: repetir === r.value ? colors.primary : colors.text 
                      }]}>
                        {r.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
            </Animated.ScrollView>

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
  flex: {
    flex: 1,
  },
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
  // ✅ NUEVO: Estilo para mensaje de error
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
