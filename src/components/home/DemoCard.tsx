import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useTheme } from '../../contexts/ThemeContext';

interface DemoCardProps {
  icon: string;
  title: string;
  subtitle: string;
  color: string;
  onPress: () => void;
}

/**
 * DemoCard - Tarjeta de demostración de funcionalidad
 * 
 * Heurísticas de Nielsen:
 * #3 Control y Libertad: Usuario puede explorar funciones sin compromiso
 * #6 Flexibilidad y Eficiencia: Acceso directo a funciones con un toque
 * #7 Diseño Estético y Minimalista: Información clara y concisa
 */
export const DemoCard: React.FC<DemoCardProps> = ({
  icon,
  title,
  subtitle,
  color,
  onPress,
}) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: color + '40',
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Icon name={icon} size={40} color={color} style={styles.icon} />
      <Text style={[styles.title, { color: colors.text }]}>
        {title}
      </Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {subtitle}
      </Text>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 140,
    marginHorizontal: 6,
  },
  icon: {
    marginBottom: 8,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
});
