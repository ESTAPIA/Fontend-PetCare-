// src/components/plans/PlanFormModal.tsx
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
import { useAuth } from '../../navigation/AppNavigator';
import petService from '../../services/petService';
import { Plan } from '../../services/planService';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 150;

interface PlanFormModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (plan: any) => void;
  plan?: Plan | null;
  errorMessage?: string;
  colors: any;
  fonts: any;
}

const ICONOS_PLAN = ['💉', '🏥', '🧼', '🎾', '🍖', '💊', '📅', '📋', '🎯', '⭐', '🩺', '💚', '🐾'];

export const PlanFormModal: React.FC<PlanFormModalProps> = ({
  visible,
  onClose,
  onSubmit,
  plan,
  errorMessage,
  colors,
  fonts,
}) => {
  const { userInfo } = useAuth();
  const [nombre, setNombre] = useState('');
  const [descripcion, setDescripcion] = useState('');
  const [icono, setIcono] = useState('🐾');
  const [idMascota, setIdMascota] = useState<number | null>(null);
  const [mascotas, setMascotas] = useState<any[]>([]);
  const [loadingMascotas, setLoadingMascotas] = useState(false);
  const [errorNombre, setErrorNombre] = useState<string>('');
  const [errorMascota, setErrorMascota] = useState<string>('');  // Nuevo estado
  
  const scrollViewRef = useRef<any>(null);
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);
  const scrollOffset = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const scrollViewHeight = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      if (plan) {
        setNombre(plan.nombre);
        setDescripcion(plan.descripcion || '');
        setIcono(plan.icono);
        setIdMascota(plan.mascota.idMascota);
      } else {
        resetForm();
        loadMascotas();
      }
      setErrorNombre('');
      setErrorMascota('');
      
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
  }, [visible, plan]);

  useEffect(() => {
    if (errorMessage && visible) {
      setTimeout(() => {
        scrollViewRef.current?.scrollTo({ y: 0, animated: true });
      }, 100);
    }
  }, [errorMessage, visible]);

  const resetForm = () => {
    setNombre('');
    setDescripcion('');
    setIcono('🐾');
    setIdMascota(null);
    setMascotas([]);
    setErrorNombre('');
    setErrorMascota('');
  };

  const loadMascotas = async () => {
    if (!userInfo?.token) return;
    try {
      setLoadingMascotas(true);
      const data = await petService.getPets(userInfo.token);
      setMascotas(data);
    } catch (error) {
      console.error('Error al cargar mascotas:', error);
    } finally {
      setLoadingMascotas(false);
    }
  };

  const handleNombreChange = (text: string) => {
    setNombre(text);
    if (errorNombre) {
      setErrorNombre('');
    }
  };

  // Limpiar error de mascota al seleccionar una
  const handleMascotaSelect = (mascotaId: number) => {
    setIdMascota(mascotaId);
    if (errorMascota) {
      setErrorMascota('');
    }
  };

const handleSubmit = () => {
  setErrorNombre('');
  setErrorMascota('');

  if (!nombre.trim()) {
    setErrorNombre('El nombre del plan es obligatorio');
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }, 100);
    return;
  }

  // Validar idMascota SOLO al crear - ahora con errorMascota separado
  if (!plan && !idMascota) {
    setErrorMascota('Debes seleccionar una mascota');
    return;
  }

  // ✅ CORREGIDO: Construir planData con todos los campos necesarios
  const planData: any = {
    nombre: nombre.trim(),
    descripcion: descripcion.trim(),
    icono,
  };

  // ✅ EDITAR: Incluir idPlan para que el handler lo detecte
  if (plan) {
    planData.idPlan = plan.idPlan;
    planData.idMascota = plan.mascota.idMascota; // ✅ AGREGAR ESTO
  } else {
    // ✅ CREAR: Agregar idMascota al body
    planData.idMascota = idMascota;
  }

  onSubmit(planData);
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
                {plan ? 'Editar Plan' : 'Nuevo Plan'}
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
              {/* Nombre */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Nombre del Plan *</Text>
                <TextInput
                  style={[
                    styles.input, 
                    { 
                      color: colors.text, 
                      borderColor: (errorNombre || errorMessage) ? '#ef4444' : colors.border,
                      backgroundColor: colors.background 
                    }
                  ]}
                  placeholder="Ej: Plan Vacunación 2025"
                  placeholderTextColor={colors.textSecondary}
                  value={nombre}
                  onChangeText={handleNombreChange}
                />
                {(errorMessage || errorNombre) ? (
                  <Text style={[styles.errorText, { color: '#ef4444' }]}>
                    {errorMessage || errorNombre}
                  </Text>
                ) : null}
              </View>

              {/* Descripción */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Descripción (opcional)</Text>
                <TextInput
                  style={[styles.textArea, { color: colors.text, borderColor: colors.border, backgroundColor: colors.background }]}
                  placeholder="Describe el plan..."
                  placeholderTextColor={colors.textSecondary}
                  value={descripcion}
                  onChangeText={setDescripcion}
                  multiline
                  numberOfLines={3}
                />
              </View>

              {/* Icono */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>Icono</Text>
                <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.iconosContainer}>
                  {ICONOS_PLAN.map((iconoItem) => (
                    <TouchableOpacity
                      key={iconoItem}
                      style={[
                        styles.iconoButton,
                        {
                          borderColor: icono === iconoItem ? colors.primary : colors.border,
                          backgroundColor: icono === iconoItem ? colors.primary + '20' : colors.background,
                        },
                      ]}
                      onPress={() => setIcono(iconoItem)}
                    >
                      <Text style={styles.iconoText}>{iconoItem}</Text>
                    </TouchableOpacity>
                  ))}
                </Animated.ScrollView>
              </View>

              {/* Mascota */}
              <View style={styles.inputGroup}>
                <Text style={[styles.label, { color: colors.text }]}>
                  Mascota * {plan && <Text style={{ fontSize: 12, color: colors.textSecondary }}>(no se puede cambiar)</Text>}
                </Text>
                {plan ? (
                  <View style={[
                    styles.mascotaButton, 
                    { 
                      borderColor: colors.border, 
                      backgroundColor: colors.background,
                      opacity: 0.6
                    }
                  ]}>
                    <Text style={styles.mascotaEmoji}>🐾</Text>
                    <Text style={[styles.mascotaNombre, { color: colors.text }]}>{plan.mascota.nombre}</Text>
                    <Text style={[styles.mascotaEspecie, { color: colors.textSecondary }]}>{plan.mascota.especie}</Text>
                  </View>
                ) : loadingMascotas ? (
                  <View style={[
                    styles.mascotasLoadingContainer,
                    { 
                      borderColor: colors.border,
                      backgroundColor: colors.background 
                    }
                  ]}>
                    <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                      Cargando mascotas...
                    </Text>
                  </View>
                ) : mascotas.length === 0 ? (
                  // Card informativa cuando no hay mascotas
                  <View style={[
                    styles.noMascotasCard,
                    { 
                      borderColor: errorMascota ? '#ef4444' : colors.border,
                      backgroundColor: colors.background 
                    }
                  ]}>
                    <Text style={styles.noMascotasEmoji}>🐾</Text>
                    <Text style={[styles.noMascotasTitle, { color: colors.text }]}>
                      No tienes mascotas registradas
                    </Text>
                    <Text style={[styles.noMascotasSubtitle, { color: colors.textSecondary }]}>
                      Ve a Inicio y crea una mascota primero
                    </Text>
                  </View>
                ) : (
                  // Lista de mascotas con borde rojo si hay error
                  <View style={[
                    styles.mascotasWrapper,
                    errorMascota && { 
                      borderWidth: 2,
                      borderColor: '#ef4444',
                      borderRadius: 12,
                      padding: 8,
                    }
                  ]}>
                    <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mascotasContainer}>
                      {mascotas.map((mascota) => (
                        <TouchableOpacity
                          key={mascota.idMascota}
                          style={[
                            styles.mascotaButton,
                            {
                              borderColor: idMascota === mascota.idMascota ? colors.primary : colors.border,
                              backgroundColor: idMascota === mascota.idMascota ? colors.primary + '20' : colors.background,
                            },
                          ]}
                          onPress={() => handleMascotaSelect(mascota.idMascota)}
                        >
                          <Text style={styles.mascotaEmoji}>🐾</Text>
                          <Text style={[styles.mascotaNombre, { color: colors.text }]}>{mascota.nombre}</Text>
                          <Text style={[styles.mascotaEspecie, { color: colors.textSecondary }]}>{mascota.especie}</Text>
                        </TouchableOpacity>
                      ))}
                    </Animated.ScrollView>
                  </View>
                )}
                {/* Mensaje de error para mascota */}
                {errorMascota && (
                  <Text style={styles.errorMascotaText}>{errorMascota}</Text>
                )}
              </View>
            </Animated.ScrollView>

            {/* Footer */}
            <View style={[styles.modalFooter, { borderTopColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.button, styles.cancelButton, { borderColor: colors.border }]}
                onPress={handleClose}
              >
                <Text style={[styles.cancelButtonText, { color: colors.textSecondary }]}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.button, styles.submitButton, { backgroundColor: colors.primary }]}
                onPress={handleSubmit}
              >
                <Text style={styles.submitButtonText}>{plan ? 'Actualizar' : 'Crear'}</Text>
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
    maxHeight: '85%',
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
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
  },
  errorText: {
    fontSize: 14,
    marginTop: 6,
    marginLeft: 4,
  },
  textArea: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
  },
  iconosContainer: {
    flexDirection: 'row',
  },
  iconoButton: {
    width: 56,
    height: 56,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconoText: {
    fontSize: 28,
  },
  mascotasContainer: {
    flexDirection: 'row',
  },
  mascotaButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    marginRight: 12,
    alignItems: 'center',
    minWidth: 100,
  },
  mascotaEmoji: {
    fontSize: 32,
    marginBottom: 4,
  },
  mascotaNombre: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 2,
  },
  mascotaEspecie: {
    fontSize: 12,
  },
  noMascotasText: {
    fontSize: 14,
    paddingVertical: 20,
  },
  // Nuevos estilos para card sin mascotas
  noMascotasCard: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  noMascotasEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  noMascotasTitle: {
    fontSize: 16,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 4,
  },
  noMascotasSubtitle: {
    fontSize: 14,
    textAlign: 'center',
  },
  mascotasWrapper: {
    // Contenedor para aplicar borde de error
  },
  mascotasLoadingContainer: {
    paddingVertical: 20,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 14,
  },
  errorMascotaText: {
    color: '#ef4444',
    fontSize: 13,
    marginTop: 8,
    marginLeft: 4,
  },
  modalFooter: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: '600',
  },
  submitButton: {},
  submitButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
