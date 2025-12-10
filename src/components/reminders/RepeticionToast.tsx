import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface RepeticionToastProps {
  visible: boolean;
  titulo: string;
  repeticion: string;
  fechaFormateada: string;
  onCrear: () => void;
  onDismiss: () => void;
  colors: any;
  fonts: any;
}

export const RepeticionToast: React.FC<RepeticionToastProps> = ({
  visible,
  titulo,
  repeticion,
  fechaFormateada,
  onCrear,
  onDismiss,
  colors,
  fonts,
}) => {
  const translateY = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    if (visible) {
      // Mostrar toast con animación
      Animated.timing(translateY, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    } else {
      // Ocultar toast
      translateY.setValue(100);
    }
  }, [visible, translateY]);

  const hideToast = () => {
    Animated.timing(translateY, {
      toValue: 100,
      duration: 200,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  };

  const handleCrear = () => {
    hideToast();
    onCrear();
  };

  const handleNoGracias = () => {
    hideToast();
  };

  if (!visible) return null;

  return (
    <Animated.View
      style={[
        styles.container,
        { 
          backgroundColor: colors.surface,
          borderColor: colors.border,
          transform: [{ translateY }],
        },
      ]}
    >
      {/* Barra superior de color success */}
      <View style={[styles.topBar, { backgroundColor: colors.success || '#4CAF50' }]} />

      <View style={styles.content}>
        {/* Icono de repetición */}
        <View style={styles.iconContainer}>
          <Ionicons name="repeat" size={24} color={colors.success || '#4CAF50'} />
        </View>
        
        <View style={styles.textContainer}>
          {/* Título del recordatorio */}
          <Text 
            style={[
              styles.title, 
              { 
                fontSize: fonts.body,
                color: colors.text 
              }
            ]}
            numberOfLines={1}
          >
            {titulo}
          </Text>
          
          {/* Info de repetición y fecha */}
          <Text 
            style={[
              styles.info, 
              { 
                fontSize: fonts.small || fonts.body - 2,
                color: colors.textSecondary 
              }
            ]}
          >
            {repeticion} • Próximo: <Text style={[styles.fechaText, { color: colors.primary }]}>{fechaFormateada}</Text>
          </Text>
        </View>

        {/* Botones */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity
            style={styles.noButton}
            onPress={handleNoGracias}
          >
            <Ionicons name="close" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[
              styles.crearButton, 
              { backgroundColor: colors.success || '#4CAF50' }
            ]}
            onPress={handleCrear}
          >
            <Text style={styles.crearButtonText}>CREAR</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Animated.View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 9999,
    overflow: 'hidden',
  },
  topBar: {
    height: 3,
    width: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    paddingRight: 8,
    gap: 10,
  },
  iconContainer: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
    marginRight: 4,
  },
  title: {
    fontWeight: '600',
    marginBottom: 2,
  },
  info: {
    fontWeight: '400',
  },
  fechaText: {
    fontWeight: '600',
  },
  buttonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  noButton: {
    padding: 6,
  },
  crearButton: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  crearButtonText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },
});
