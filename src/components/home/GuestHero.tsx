import React from 'react';
import { Text, StyleSheet, Dimensions, Image } from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';

interface GuestHeroProps {
  subtitle: string;
}

/**
 * GuestHero - Hero section para usuarios invitados
 * 
 * Heurísticas de Nielsen:
 * #1 Visibilidad del Estado: Muestra claramente que está en modo invitado
 * #2 Relación con el Mundo Real: Íconos y lenguaje familiares
 * #7 Diseño Estético y Minimalista: Información esencial, sin distracciones
 */
export const GuestHero: React.FC<GuestHeroProps> = ({ subtitle }) => {
  const { colors } = useTheme();

  return (
    <LinearGradient
      colors={[colors.primary + '20', colors.background]}
      style={styles.container}
    >
      <Image
        source={require('../../assets/petcare-splashScreen.png')}
        style={styles.image}
        resizeMode="contain"
      />
      
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        {subtitle}
      </Text>
    </LinearGradient>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    paddingVertical: 24,
    paddingHorizontal: 16,
    alignItems: 'center',
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 16,
  },
  image: {
    width: width * 0.5,
    height: width * 0.5,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
  },
});
