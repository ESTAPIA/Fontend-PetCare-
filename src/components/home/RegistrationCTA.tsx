import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';
import { CustomButton } from '../common/CustomButton';
import { FeatureItem } from './FeatureItem';

interface RegistrationCTAProps {
  onRegister: () => void;
}

/**
 * RegistrationCTA - Call to Action para registro de usuario
 * 
 * Heurísticas de Nielsen:
 * #5 Reconocimiento antes que Recuerdo: Beneficios claros y visibles
 * #7 Diseño Estético y Minimalista: Solo información esencial
 */
export const RegistrationCTA: React.FC<RegistrationCTAProps> = ({
  onRegister,
}) => {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface }]}>
      {/* Header */}
      <View style={styles.header}>
        <Icon name="star" size={24} color={colors.primary} />
        <Text style={[styles.title, { color: colors.text }]}>
          Desbloquea más funciones
        </Text>
      </View>

      {/* Lista de Beneficios */}
      <View style={styles.featuresList}>
        <FeatureItem icon="notifications-active" text="Recordatorios personalizados" />
        <FeatureItem icon="pets" text="Gestiona tus mascotas" />
        <FeatureItem icon="analytics" text="Historial de cuidados" />
      </View>

      {/* Botón Principal */}
      <CustomButton
        title="Crear cuenta gratis"
        onPress={onRegister}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 16,
    padding: 20,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 12,
    flex: 1,
  },
  featuresList: {
    marginBottom: 20,
  },
});
