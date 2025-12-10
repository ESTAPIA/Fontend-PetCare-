// src/components/pets/GenderSelectionModal.tsx
import React, { useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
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
  Easing,
} from 'react-native-reanimated';
import { useTheme } from '../../contexts/ThemeContext';
import Svg, { Path, Circle } from 'react-native-svg';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 100;

interface GenderOption {
  value: string;
  label: string;
  icon: string;
  description: string;
}

const GENDER_OPTIONS: GenderOption[] = [
  { value: 'Macho', label: 'Macho', icon: 'male', description: 'Mascota macho' },
  { value: 'Hembra', label: 'Hembra', icon: 'female', description: 'Mascota hembra' },
  { value: 'Desconocido', label: 'Desconocido', icon: 'unknown', description: 'No estoy seguro' },
];

// ✅ Iconos SVG
const MaleIcon = ({ color, size = 32 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="9" cy="15" r="5" stroke={color} strokeWidth="2" />
    <Path
      d="M13.5 10.5L19 5M19 5h-4.5M19 5v4.5"
      stroke={color}
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

const FemaleIcon = ({ color, size = 32 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="8" r="5" stroke={color} strokeWidth="2" />
    <Path d="M12 13v8M9 18h6" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const UnknownIcon = ({ color, size = 32 }: { color: string; size?: number }) => (
  <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
    <Circle cx="12" cy="12" r="9" stroke={color} strokeWidth="2" />
    <Path d="M12 8v.01M12 12v4" stroke={color} strokeWidth="2" strokeLinecap="round" />
  </Svg>
);

const getGenderIcon = (icon: string, color: string, size: number) => {
  switch (icon) {
    case 'male':
      return <MaleIcon color={color} size={size} />;
    case 'female':
      return <FemaleIcon color={color} size={size} />;
    case 'unknown':
      return <UnknownIcon color={color} size={size} />;
    default:
      return null;
  }
};

interface GenderSelectionModalProps {
  visible: boolean;
  currentValue: string;
  onSelect: (value: string) => void;
  onClose: () => void;
}

export const GenderSelectionModal: React.FC<GenderSelectionModalProps> = ({
  visible,
  currentValue,
  onSelect,
  onClose,
}) => {
  const { colors, fonts } = useTheme();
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

  const handleSelect = (value: string) => {
    onSelect(value);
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
              },
              animatedStyle,
            ]}
          >
            {/* ✅ Handle con gesture */}
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.dragIndicatorContainer}>
                <View style={[styles.dragIndicator, { backgroundColor: colors.border }]} />
                <Text style={[styles.dragHint, { color: colors.textSecondary }]}>Desliza para cerrar</Text>
              </Animated.View>
            </GestureDetector>

            {/* Header */}
            <View style={styles.header}>
              <Text style={[styles.title, { fontSize: fonts.heading, color: colors.text }]}>
                Selecciona el género
              </Text>
              <Text style={[styles.subtitle, { fontSize: fonts.caption, color: colors.textSecondary }]}>
                Elige el género de tu mascota
              </Text>
            </View>

            {/* Opciones */}
            <View style={styles.optionsContainer}>
              {GENDER_OPTIONS.map((option) => {
                const isSelected = currentValue === option.value;
                return (
                  <TouchableOpacity
                    key={option.value}
                    style={[
                      styles.option,
                      {
                        backgroundColor: isSelected ? colors.primary + '15' : colors.background,
                        borderColor: isSelected ? colors.primary : colors.border,
                      },
                    ]}
                    onPress={() => handleSelect(option.value)}
                  >
                    <View
                      style={[
                        styles.optionIcon,
                        {
                          backgroundColor: isSelected ? colors.primary + '20' : colors.primaryLight + '20',
                        },
                      ]}
                    >
                      {getGenderIcon(option.icon, isSelected ? colors.primary : colors.textSecondary, 32)}
                    </View>
                    <View style={styles.optionText}>
                      <Text
                        style={[
                          styles.optionTitle,
                          { fontSize: fonts.body, color: isSelected ? colors.primary : colors.text },
                        ]}
                      >
                        {option.label}
                      </Text>
                      <Text style={[styles.optionDescription, { fontSize: fonts.caption, color: colors.textSecondary }]}>
                        {option.description}
                      </Text>
                    </View>
                    {isSelected && (
                      <View style={[styles.checkmark, { backgroundColor: colors.primary }]}>
                        <Text style={styles.checkmarkText}>✓</Text>
                      </View>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Botón cancelar */}
            <TouchableOpacity style={[styles.cancelButton, { backgroundColor: colors.background }]} onPress={handleClose}>
              <Text style={[styles.cancelButtonText, { fontSize: fonts.body, color: colors.textSecondary }]}>
                Cancelar
              </Text>
            </TouchableOpacity>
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
    paddingBottom: 40,
    maxHeight: '70%',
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
    paddingBottom: 24,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    textAlign: 'center',
  },
  optionsContainer: {
    paddingHorizontal: 24,
    gap: 12,
    marginBottom: 16,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
  },
  optionIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionText: {
    flex: 1,
  },
  optionTitle: {
    fontWeight: '600',
    marginBottom: 2,
  },
  optionDescription: {
    lineHeight: 16,
  },
  checkmark: {
    width: 28,
    height: 28,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmarkText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    marginHorizontal: 24,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelButtonText: {
    fontWeight: '600',
  },
});
