import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Dimensions, Animated, Image, useColorScheme } from 'react-native';

interface SplashScreenProps {
  onFinish: () => void;
}

/**
 * SplashScreen - Pantalla de bienvenida con imagen estática y animación fade
 * ✅ AHORA RESPETA EL TEMA DEL SISTEMA desde el inicio
 */
export const SplashScreen: React.FC<SplashScreenProps> = ({ onFinish }) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  
  // ✅ NUEVO: Detectar tema del sistema
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  useEffect(() => {
    console.log('🎬 SplashScreen: Iniciando animación (Tema:', isDark ? 'Oscuro' : 'Claro', ')');

    // Animación de entrada (fade in + scale up)
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Finalizar splash tras 2.5 segundos
    const timer = setTimeout(() => {
      // Animación de salida (fade out)
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start(() => {
        console.log('✅ SplashScreen: Animación completada, transicionando a app');
        onFinish();
      });
    }, 2200);

    return () => {
      console.log('🧹 SplashScreen: Limpiando timer');
      clearTimeout(timer);
    };
  }, [onFinish, fadeAnim, scaleAnim]);

  return (
    <View style={[
      styles.container,
      // ✅ MODIFICADO: Fondo dinámico según tema del sistema
      { backgroundColor: isDark ? '#121212' : '#FFFFFF' }
    ]}>
      <Animated.View
        style={[
          styles.imageContainer,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >
        <Image
          source={require('../../assets/petcare-splashScreen.png')}
          style={styles.image}
          resizeMode="contain"
        />
      </Animated.View>
    </View>
  );
};

const { width } = Dimensions.get('window');

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageContainer: {
    width: width * 0.7,
    height: width * 0.7,
    justifyContent: 'center',
    alignItems: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
  },
});