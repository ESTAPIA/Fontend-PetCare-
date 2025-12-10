// src/components/profile/EditFieldModal.tsx
import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Animated,
  PanResponder,
  Dimensions,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { UserIcon, EmailIcon } from '../common/TabIcons';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface EditFieldModalProps {
  visible: boolean;
  onClose: () => void;
  iconType?: 'user' | 'email' | 'emoji';
  icon?: string;
  label: string;
  value: string;
  onSave: (newValue: string) => Promise<void>;
  placeholder?: string;
  keyboardType?: 'default' | 'email-address';
  validation?: (value: string) => string | null;
}

export const EditFieldModal: React.FC<EditFieldModalProps> = ({
  visible,
  onClose,
  iconType = 'emoji',
  icon = '📝',
  label,
  value,
  onSave,
  placeholder,
  keyboardType = 'default',
  validation,
}) => {
  const { colors, fonts } = useTheme();
  const [editValue, setEditValue] = useState(value);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const translateY = React.useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (visible) {
      setEditValue(value);
      setError(null);
      // Animar entrada
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();
    } else {
      // Animar salida
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [visible, value]);

  // Gestos para deslizar hacia abajo
  const panResponder = React.useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: (_, gestureState) => {
        // Solo activar si desliza hacia abajo
        return gestureState.dy > 5;
      },
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          translateY.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 100) {
          // Si desliza más de 100px, cerrar
          onClose();
        } else {
          // Si no, volver a la posición original
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
            tension: 50,
            friction: 8,
          }).start();
        }
      },
    })
  ).current;

  const handleSave = async () => {
    if (validation) {
      const validationError = validation(editValue);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    if (editValue === value) {
      onClose();
      return;
    }

    setLoading(true);
    setError(null);

    try {
      await onSave(editValue);
      onClose();
    } catch (err: any) {
      setError(err.message || 'Error al guardar');
    } finally {
      setLoading(false);
    }
  };

  const renderIcon = () => {
    const iconColor = colors.primary;
    const iconSize = 32;

    switch (iconType) {
      case 'user':
        return <UserIcon color={iconColor} size={iconSize} />;
      case 'email':
        return <EmailIcon color={iconColor} size={iconSize} />;
      default:
        return <Text style={[styles.iconEmoji, { fontSize: iconSize }]}>{icon}</Text>;
    }
  };

  if (!visible) return null;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <TouchableOpacity 
          style={StyleSheet.absoluteFill} 
          activeOpacity={1} 
          onPress={onClose}
        />
        
        <Animated.View
          style={[
            styles.modalContainer,
            { 
              backgroundColor: colors.surface,
              transform: [{ translateY }],
            },
          ]}
        >
          {/* Handle bar con gestos */}
          <View {...panResponder.panHandlers} style={styles.handleContainer}>
            <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
          </View>

          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={styles.content}
          >
            {/* Header */}
            <View style={styles.header}>
              <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                {renderIcon()}
              </View>
              <Text style={[styles.title, { fontSize: fonts.heading, color: colors.text }]}>
                Editar {label}
              </Text>
            </View>

            {/* Input */}
            <View style={styles.inputContainer}>
              <Text style={[styles.label, { fontSize: fonts.caption, color: colors.textSecondary }]}>
                {label}
              </Text>
              <TextInput
                style={[
                  styles.input,
                  {
                    fontSize: fonts.body,
                    color: colors.text,
                    borderColor: error ? colors.error : colors.border,
                    backgroundColor: colors.background,
                  },
                ]}
                value={editValue}
                onChangeText={(text) => {
                  setEditValue(text);
                  setError(null);
                }}
                placeholder={placeholder}
                placeholderTextColor={colors.textSecondary}
                keyboardType={keyboardType}
                autoFocus
              />
              {error && (
                <Text style={[styles.errorText, { color: colors.error }]}>
                  {error}
                </Text>
              )}
            </View>

            {/* Botones */}
            <View style={styles.buttonsContainer}>
              <TouchableOpacity
                style={[
                  styles.button,
                  styles.cancelButton,
                  { borderColor: colors.border, backgroundColor: colors.background },
                ]}
                onPress={onClose}
                disabled={loading}
              >
                <Text style={[styles.cancelButtonText, { fontSize: fonts.body, color: colors.text }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.button, styles.saveButton, { backgroundColor: colors.primary }]}
                onPress={handleSave}
                disabled={loading}
              >
                {loading ? (
                  <ActivityIndicator size="small" color="#FFF" />
                ) : (
                  <Text style={[styles.saveButtonText, { fontSize: fonts.body }]}>
                    Guardar
                  </Text>
                )}
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </Animated.View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: SCREEN_HEIGHT * 0.7,
  },
  handleContainer: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  handleBar: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  content: {
    padding: 24,
    paddingBottom: 40,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconEmoji: {
    fontSize: 32,
  },
  title: {
    fontWeight: 'bold',
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    marginBottom: 8,
    fontWeight: '600',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
  },
  errorText: {
    fontSize: 12,
    marginTop: 8,
  },
  buttonsContainer: {
    flexDirection: 'row',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 2,
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  saveButton: {},
  saveButtonText: {
    color: '#FFF',
    fontWeight: 'bold',
  },
});
