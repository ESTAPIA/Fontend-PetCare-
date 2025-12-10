import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { EditIcon, UserIcon, EmailIcon } from '../common/TabIcons';
import { EditFieldModal } from './EditFieldModal'; // ✅ Importar modal
import Toast from 'react-native-toast-message';

interface EditableInfoFieldProps {
  icon?: string;
  iconType?: 'user' | 'email' | 'emoji';
  label: string;
  value: string;
  onSave: (newValue: string) => Promise<void>;
  placeholder?: string;
  keyboardType?: 'default' | 'email-address';
  validation?: (value: string) => string | null;
}

export const EditableInfoField: React.FC<EditableInfoFieldProps> = ({
  icon = '📝',
  iconType = 'emoji',
  label,
  value,
  onSave,
  placeholder,
  keyboardType = 'default',
  validation,
}) => {
  const { colors, fonts } = useTheme();
  const [showModal, setShowModal] = useState(false);

  const handleSave = async (newValue: string) => {
    try {
      await onSave(newValue);
      Toast.show({
        type: 'success',
        text1: 'Éxito',
        text2: 'Información actualizada correctamente',
      });
    } catch (error: any) {
      throw error; // El modal manejará el error
    }
  };

  const renderIcon = () => {
    const iconColor = colors.primary;
    const iconSize = 24;

    switch (iconType) {
      case 'user':
        return <UserIcon color={iconColor} size={iconSize} />;
      case 'email':
        return <EmailIcon color={iconColor} size={iconSize} />;
      default:
        return <Text style={[styles.iconEmoji, { fontSize: iconSize }]}>{icon}</Text>;
    }
  };

  return (
    <>
      <View style={styles.container}>
        <View style={styles.row}>
          <View style={styles.iconContainer}>{renderIcon()}</View>

          <View style={styles.content}>
            <Text style={[styles.label, { fontSize: fonts.caption, color: colors.primary }]}>
              {label}
            </Text>
            <Text
              style={[styles.value, { fontSize: fonts.body, color: colors.text }]}
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {value}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => setShowModal(true)}
            style={[styles.iconButton, { backgroundColor: colors.primary + '20' }]}
          >
            <EditIcon color={colors.primary} size={18} />
          </TouchableOpacity>
        </View>
      </View>

      {/* Modal de edición */}
      <EditFieldModal
        visible={showModal}
        onClose={() => setShowModal(false)}
        iconType={iconType}
        icon={icon}
        label={label}
        value={value}
        onSave={handleSave}
        placeholder={placeholder}
        keyboardType={keyboardType}
        validation={validation}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    marginVertical: 8,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: 'transparent',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    marginRight: 16,
    justifyContent: 'center',
    alignItems: 'center',
    width: 28,
    height: 28,
  },
  iconEmoji: {
    fontSize: 28,
  },
  content: {
    flex: 1,
    marginRight: 12,
  },
  label: {
    marginBottom: 4,
  },
  value: {
    fontWeight: '500',
  },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
