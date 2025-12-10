import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Animated } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { TrashIcon } from './TabIcons';

export type UndoToastType = 'delete' | 'complete';

interface UndoToastProps {
  visible: boolean;
  message: string;
  onUndo: () => void;
  onDismiss: () => void;
  duration?: number;
  type?: UndoToastType;
  colors: any;
  fonts: any;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  visible,
  message,
  onUndo,
  onDismiss,
  duration = 5000,
  type = 'delete',
  colors,
  fonts,
}) => {
  const translateY = useRef(new Animated.Value(100)).current;
  const progressAnim = useRef(new Animated.Value(100)).current;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timeLeft, setTimeLeft] = useState(duration / 1000);

  useEffect(() => {
    if (visible) {
      // Reset progress y contador
      progressAnim.setValue(100);
      setTimeLeft(duration / 1000);

      // Mostrar toast
      Animated.spring(translateY, {
        toValue: 0,
        useNativeDriver: true,
        tension: 100,
        friction: 10,
      }).start();

      // Animar barra de progreso
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();

      // Actualizar contador cada segundo
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          const newTime = prev - 1;
          return newTime > 0 ? newTime : 0;
        });
      }, 1000);

      // Auto-ocultar después del duration
      timerRef.current = setTimeout(() => {
        hideToast();
      }, duration);
    } else {
      hideToast();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [visible]);

  const hideToast = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    Animated.timing(translateY, {
      toValue: 100,
      duration: 250,
      useNativeDriver: true,
    }).start(() => {
      onDismiss();
    });
  };

  const handleUndo = () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }
    hideToast();
    onUndo();
  };

  if (!visible) return null;

  const progressWidth = progressAnim.interpolate({
    inputRange: [0, 100],
    outputRange: ['0%', '100%'],
  });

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
      {/* Barra de progreso - color según tipo */}
      <View style={[styles.progressBarContainer, { backgroundColor: colors.border }]}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              backgroundColor: type === 'complete' ? (colors.success || '#4CAF50') : colors.error,
              width: progressWidth,
            },
          ]}
        />
      </View>

      <View style={styles.content}>
        {/* Icono según tipo: TrashIcon para delete, checkmark-circle para complete */}
        <View style={styles.iconContainer}>
          {type === 'complete' ? (
            <Ionicons name="checkmark-circle" size={24} color={colors.success || '#4CAF50'} />
          ) : (
            <TrashIcon color={colors.error} size={24} />
          )}
        </View>
        
        <View style={styles.textContainer}>
          <Text 
            style={[
              styles.message, 
              { 
                fontSize: fonts.body,
                color: colors.text 
              }
            ]}
          >
            {message}
          </Text>
          <Text 
            style={[
              styles.timer, 
              { 
                fontSize: fonts.small || fonts.body - 2,
                color: colors.textSecondary 
              }
            ]}
          >
            {timeLeft}s restantes
          </Text>
        </View>
        <TouchableOpacity
          style={[
            styles.undoButton, 
            { backgroundColor: colors.primary }
          ]}
          onPress={handleUndo}
        >
          <Text 
            style={[
              styles.undoButtonText, 
              { fontSize: fonts.body }
            ]}
          >
            DESHACER
          </Text>
        </TouchableOpacity>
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
  progressBarContainer: {
    height: 3,
    width: '100%',
  },
  progressBar: {
    height: '100%',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
  },
  iconContainer: {
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
  },
  textContainer: {
    flex: 1,
  },
  message: {
    fontWeight: '500',
    marginBottom: 2,
  },
  timer: {
    fontWeight: '400',
    opacity: 0.7,
  },
  undoButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  undoButtonText: {
    color: '#FFF',
    fontWeight: '700',
  },
});
