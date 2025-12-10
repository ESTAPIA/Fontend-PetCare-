// src/components/pets/SpeciesSelectionModal.tsx
import React, { useState, useEffect, useMemo, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
  TextInput,
  FlatList,
  Keyboard,
  Platform,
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
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 100;

interface SpeciesSelectionModalProps {
  visible: boolean;
  currentValue: string;
  especies: any[];
  onSelect: (value: string) => void;
  onClose: () => void;
  onCustomSpecies: () => void;
}

export const SpeciesSelectionModal: React.FC<SpeciesSelectionModalProps> = ({
  visible,
  currentValue,
  especies,
  onSelect,
  onClose,
  onCustomSpecies,
}) => {
  const { colors, fonts } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);
  const flatListRef = useRef<FlatList>(null);

  // 🎹 Listener para detectar teclado y ajustar altura del modal
  useEffect(() => {
    const keyboardShowEvent = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const keyboardHideEvent = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';

    const showSubscription = Keyboard.addListener(keyboardShowEvent, (e) => {
      setKeyboardHeight(e.endCoordinates.height);
    });

    const hideSubscription = Keyboard.addListener(keyboardHideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  useEffect(() => {
    if (visible) {
      setSearchQuery('');
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
      setTimeout(() => {
        translateY.value = withSpring(0, {
          damping: 30,
          stiffness: 300,
          mass: 0.8,
        });
        opacity.value = withTiming(1, { duration: 250 });
        
        // Scroll al inicio después de abrir
        setTimeout(() => {
          flatListRef.current?.scrollToOffset({ offset: 0, animated: false });
        }, 100);
      }, 50);
    } else {
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
    }
  }, [visible]);

  const filteredEspecies = useMemo(() => {
    if (!searchQuery.trim()) return especies;
    const query = searchQuery.toLowerCase();
    return especies.filter((especie) =>
      especie.nombre.toLowerCase().includes(query)
    );
  }, [searchQuery, especies]);

  const handleSelect = (value: string) => {
    onSelect(value);
    handleClose();
  };

  const handleCustom = () => {
    onCustomSpecies();
    handleClose();
  };

  const handleClose = () => {
    translateY.value = withTiming(SCREEN_HEIGHT, {
      duration: 250,
      easing: Easing.in(Easing.ease),
    });
    opacity.value = withTiming(0, { duration: 250 });

    setTimeout(() => {
      onClose();
      setSearchQuery('');
    }, 250);
  };

  const panGesture = Gesture.Pan()
    .minDistance(0)
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      } else {
        translateY.value = event.translationY * 0.2;
      }
    })
    .onEnd(() => {
      if (translateY.value > DISMISS_THRESHOLD) {
        translateY.value = withTiming(
          SCREEN_HEIGHT,
          {
            duration: 300,
            easing: Easing.out(Easing.ease),
          },
          (finished) => {
            if (finished) {
              runOnJS(handleClose)();
            }
          }
        );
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

  const renderItem = ({ item }: { item: any }) => {
    const isSelected = currentValue === item.nombre;
    return (
      <TouchableOpacity
        style={[
          styles.option,
          {
            backgroundColor: isSelected ? colors.primary + '15' : 'transparent',
            borderBottomColor: colors.border,
          },
        ]}
        onPress={() => handleSelect(item.nombre)}
      >
        <Text
          style={[
            styles.optionText,
            {
              fontSize: fonts.body,
              color: isSelected ? colors.primary : colors.text,
              fontWeight: isSelected ? '600' : '400',
            },
          ]}
        >
          {item.nombre}
        </Text>
        {isSelected && (
          <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
            <Text style={styles.checkmarkText}>✓</Text>
          </View>
        )}
      </TouchableOpacity>
    );
  };

  if (!visible) return null;

  return (
    <Modal visible={visible} animationType="none" transparent onRequestClose={handleClose} statusBarTranslucent>
      <GestureHandlerRootView style={styles.flex}>
        <View style={styles.flex}>
          <Animated.View style={[styles.modalOverlay, backdropStyle]}>
            <TouchableOpacity style={styles.flex} activeOpacity={1} onPress={handleClose} />
          </Animated.View>

          <Animated.View
            style={[
              styles.modalContent,
              {
                backgroundColor: colors.surface,
                // 🎹 Mover modal hacia arriba cuando el teclado está visible
                bottom: keyboardHeight > 0 ? keyboardHeight : 0,
                // Ajustar altura máxima para que no se salga de la pantalla
                maxHeight: keyboardHeight > 0 
                  ? SCREEN_HEIGHT - keyboardHeight - 80 
                  : SCREEN_HEIGHT * 0.8,
              },
              animatedStyle,
            ]}
          >
            {/* Handle con gesture */}
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.dragIndicatorContainer}>
                <View style={[styles.dragIndicator, { backgroundColor: colors.border }]} />
                <Text style={[styles.dragHint, { color: colors.textSecondary }]}>Desliza para cerrar</Text>
              </Animated.View>
            </GestureDetector>

            {/* Header - FIJO */}
            <View style={[styles.header, { backgroundColor: colors.surface }]}>
              <Text style={[styles.title, { fontSize: fonts.heading, color: colors.text }]}>
                Selecciona la especie
              </Text>
            </View>

            {/* Barra de búsqueda - FIJA */}
            <View style={[styles.searchContainer, { backgroundColor: colors.surface }]}>
              <TextInput
                style={[
                  styles.searchInput,
                  {
                    backgroundColor: colors.background,
                    borderColor: colors.border,
                    color: colors.text,
                  },
                ]}
                placeholder="Buscar especie..."
                placeholderTextColor={colors.textSecondary}
                value={searchQuery}
                onChangeText={(text) => {
                  setSearchQuery(text);
                  // Scroll al inicio cuando busca
                  flatListRef.current?.scrollToOffset({ offset: 0, animated: true });
                }}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            {/* Lista de especies */}
            <FlatList
              ref={flatListRef}
              data={filteredEspecies}
              renderItem={renderItem}
              keyExtractor={(item, index) => `${item.idEspecie || index}`}
              style={styles.list}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={true}
              keyboardShouldPersistTaps="handled"
              initialNumToRender={15}
              maxToRenderPerBatch={10}
              windowSize={10}
              removeClippedSubviews={true}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
                    No se encontraron especies
                  </Text>
                </View>
              }
            />

            {/* Botón FIJO ABAJO */}
            <View style={[styles.footerContainer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
              <TouchableOpacity
                style={[
                  styles.customButton,
                  {
                    backgroundColor: colors.primaryLight + '20',
                    borderColor: colors.primary,
                  },
                ]}
                onPress={handleCustom}
              >
                <Text style={[styles.customButtonText, { color: colors.primary }]}>
                  + Agregar otra especie (no está en la lista)
                </Text>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '80%',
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
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 16,
    paddingTop: 4,
  },
  title: {
    fontWeight: 'bold',
  },
  searchContainer: {
    paddingHorizontal: 24,
    paddingBottom: 12,
    paddingTop: 4,
  },
  searchInput: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
    fontSize: 16,
  },
  list: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 24,
    paddingTop: 0,
    paddingBottom: 0,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
  },
  optionText: {
    flex: 1,
  },
  checkmark: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: 'bold',
  },
  emptyContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
  },
  footerContainer: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    borderTopWidth: 1,
  },
  customButton: {
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
  },
  customButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
