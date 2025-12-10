import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface FeatureItemProps {
  icon: string;
  text: string;
}

/**
 * FeatureItem - Item de lista de beneficios
 * 
 * Heurísticas de Nielsen:
 * #2 Relación con el Mundo Real: Íconos reconocibles
 * #5 Reconocimiento antes que Recuerdo: Beneficios visibles sin memorizar
 */
export const FeatureItem: React.FC<FeatureItemProps> = ({ icon, text }) => {
  const { colors } = useTheme();

  return (
    <View style={styles.container}>
      <Icon name={icon} size={20} color={colors.primary} style={styles.icon} />
      <Text style={[styles.text, { color: colors.text }]}>
        {text}
      </Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 6,
  },
  icon: {
    marginRight: 12,
  },
  text: {
    fontSize: 15,
    flex: 1,
  },
});
