// src/components/profile/PhotoOptionsModal.tsx
import React, { useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { CameraIcon } from '../common/TabIcons';

const SCREEN_HEIGHT = Dimensions.get('window').height;

interface PhotoOptionsModalProps {
  visible: boolean;
  onClose: () => void;
  onTakePhoto: () => void;
  onSelectGallery: () => void;
}

export const PhotoOptionsModal: React.FC<PhotoOptionsModalProps> = ({
  visible,
  onClose,
  onTakePhoto,
  onSelectGallery,
}) => {
  const { colors, fonts } = useTheme();
  const translateY = useRef(new Animated.Value(SCREEN_HEIGHT)).current;

  useEffect(() => {
    if (visible) {
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 50,
        friction: 8,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: SCREEN_HEIGHT,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }
  }, [visible]);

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
          {/* Handle bar */}
          <View style={styles.handleContainer}>
            <View style={[styles.handleBar, { backgroundColor: colors.border }]} />
          </View>

          {/* Header */}
          <View style={styles.header}>
            <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
              <CameraIcon color={colors.primary} size={32} />
            </View>
            <Text style={[styles.title, { fontSize: fonts.heading, color: colors.text }]}>
              Cambiar foto de perfil
            </Text>
            <Text style={[styles.subtitle, { fontSize: fonts.caption, color: colors.textSecondary }]}>
              Selecciona una opción
            </Text>
          </View>

          {/* Opciones */}
          <View style={styles.optionsContainer}>
            {/* Tomar foto */}
            <TouchableOpacity
              style={[styles.option, { backgroundColor: colors.background }]}
              onPress={() => {
                onClose();
                setTimeout(onTakePhoto, 300);
              }}
            >
              <View style={[styles.optionIcon, { backgroundColor: colors.primary + '20' }]}>
                <Text style={styles.optionEmoji}>📸</Text>
              </View>
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { fontSize: fonts.body, color: colors.text }]}>
                  Tomar Foto
                </Text>
                <Text style={[styles.optionDescription, { fontSize: fonts.caption, color: colors.textSecondary }]}>
                  Abre la cámara para tomar una foto
                </Text>
              </View>
            </TouchableOpacity>

            {/* Seleccionar de galería */}
            <TouchableOpacity
              style={[styles.option, { backgroundColor: colors.background }]}
              onPress={() => {
                onClose();
                setTimeout(onSelectGallery, 300);
              }}
            >
              <View style={[styles.optionIcon, { backgroundColor: colors.primary + '20' }]}>
                <Text style={styles.optionEmoji}>🖼️</Text>
              </View>
              <View style={styles.optionText}>
                <Text style={[styles.optionTitle, { fontSize: fonts.body, color: colors.text }]}>
                  Seleccionar de Galería
                </Text>
                <Text style={[styles.optionDescription, { fontSize: fonts.caption, color: colors.textSecondary }]}>
                  Elige una foto de tu galería
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {/* Botón cancelar */}
          <TouchableOpacity
            style={[styles.cancelButton, { backgroundColor: colors.background }]}
            onPress={onClose}
          >
            <Text style={[styles.cancelButtonText, { fontSize: fonts.body, color: colors.textSecondary }]}>
              Cancelar
            </Text>
          </TouchableOpacity>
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
    paddingBottom: 40,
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
  header: {
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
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
  },
  optionIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  optionEmoji: {
    fontSize: 24,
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
