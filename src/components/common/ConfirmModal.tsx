// src/components/common/ConfirmModal.tsx
import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { TrashIcon, LogoutIcon, WarningIcon } from './TabIcons';

interface ConfirmModalProps {
  visible: boolean;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onCancel: () => void;
  confirmColor?: string;
  icon?: string;
  iconType?: 'emoji' | 'trash' | 'logout' | 'check' | 'warning'; // ✅ Agregar 'warning'
}

export const ConfirmModal: React.FC<ConfirmModalProps> = ({
  visible,
  title,
  message,
  confirmText = 'Confirmar',
  cancelText = 'Cancelar',
  onConfirm,
  onCancel,
  confirmColor,
  icon = '⚠️',
  iconType = 'emoji',
}) => {
  const { colors, fonts } = useTheme();
  const finalConfirmColor = confirmColor || colors.error;

  const renderIcon = () => {
    switch (iconType) {
      case 'trash':
        return <TrashIcon color={colors.error} size={32} />;
      case 'logout':
        return <LogoutIcon color={colors.error} size={32} />;
      case 'check':
        return <Text style={styles.icon}>✓</Text>;
      case 'warning':
        return <WarningIcon color={colors.warning || '#FF9800'} size={32} />; // ✅ Nuevo caso
      case 'emoji':
      default:
        return <Text style={styles.icon}>{icon}</Text>;
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
          {/* Icono */}
          <View style={[
            styles.iconContainer,
            { backgroundColor: finalConfirmColor + '20' }
          ]}>
            {renderIcon()}
          </View>

          {/* Título */}
          <Text style={[
            styles.title,
            { color: colors.text, fontSize: fonts.title }
          ]}>
            {title}
          </Text>

          {/* Mensaje */}
          <Text style={[
            styles.message,
            { color: colors.textSecondary, fontSize: fonts.body }
          ]}>
            {message}
          </Text>

          {/* Botones */}
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              style={[
                styles.button,
                styles.cancelButton,
                { borderColor: colors.border, backgroundColor: colors.background }
              ]}
              onPress={onCancel}
            >
              <Text style={[
                styles.cancelButtonText,
                { color: colors.text, fontSize: fonts.body }
              ]}>
                {cancelText}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.button,
                { backgroundColor: finalConfirmColor }
              ]}
              onPress={onConfirm}
            >
              <Text style={[
                styles.confirmButtonText,
                { color: '#FFFFFF', fontSize: fonts.body }
              ]}>
                {confirmText}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    borderRadius: 20,
    padding: 24,
    width: '85%',
    maxWidth: 400,
    alignItems: 'center',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  iconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  icon: {
    fontSize: 32,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  message: {
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  confirmButtonText: {
    fontWeight: '600',
  },
});
