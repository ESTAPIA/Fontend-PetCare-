import React from 'react';
import { View, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface UserAvatarProps {
  photoUrl?: string | null;
  alias?: string;
  size?: number;
  onPress?: () => void;
  showBorder?: boolean;
}

/**
 * Componente reutilizable para mostrar avatar de usuario
 * Prioridad de visualización:
 * 1. Foto de perfil (si existe)
 * 2. Inicial del alias (primera letra)
 * 3. Ícono genérico de MaterialIcons (account-circle)
 */
export const UserAvatar: React.FC<UserAvatarProps> = ({
  photoUrl,
  alias: _alias, // Prefijo _ para indicar que no se usa directamente
  size = 40,
  onPress,
  showBorder = true,
}) => {
  const { colors } = useTheme();

  // 🔍 LOG: Props del UserAvatar
  console.log('🔍 UserAvatar - photoUrl:', photoUrl);
  console.log('🔍 UserAvatar - alias:', _alias);
  console.log('🔍 UserAvatar - size:', size);
  console.log('🔍 UserAvatar - showBorder:', showBorder);

  const containerStyle = [
    styles.container,
    {
      width: size,
      height: size,
      borderRadius: size / 2,
      backgroundColor: photoUrl ? 'transparent' : colors.primaryLight + '30',
      borderWidth: showBorder ? 2 : 0,
      borderColor: colors.primary,
    },
  ];

  const renderContent = () => {
    // Opción 1: Mostrar foto de perfil
    if (photoUrl) {
      return (
        <Image
          source={{ uri: photoUrl }}
          style={[
            styles.photo,
            {
              width: size,
              height: size,
              borderRadius: size / 2,
            },
          ]}
          resizeMode="cover"
        />
      );
    }

    // Opción 2: Mostrar ícono de MaterialIcons
    return (
      <Icon 
        name="account-circle" 
        size={size * 0.9} 
        color={colors.primary} 
      />
    );
  };

  // Si tiene onPress, envolver en TouchableOpacity
  if (onPress) {
    return (
      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        style={styles.touchable}
      >
        <View style={containerStyle}>
          {renderContent()}
        </View>
      </TouchableOpacity>
    );
  }

  // Sin onPress, solo View
  return (
    <View style={containerStyle}>
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  touchable: {
    padding: 4,
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    overflow: 'hidden',
  },
  photo: {
    // La imagen ocupará todo el contenedor
  },
});
