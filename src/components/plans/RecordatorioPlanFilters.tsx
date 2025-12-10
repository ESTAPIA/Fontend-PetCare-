// src/components/plans/RecordatorioPlanFilters.tsx
import React, { useEffect, useRef, useState } from 'react';
import { 
  View, 
  StyleSheet, 
  TouchableOpacity, 
  ScrollView, 
  Text,
  Animated 
} from 'react-native';

interface RecordatorioPlanFiltersProps {
  filtroActivo: 'pendientes' | 'cercanos' | 'vencidos' | 'completados';
  onFiltroChange: (filtro: 'pendientes' | 'cercanos' | 'vencidos' | 'completados') => void;
  colors: any;
  refreshing: boolean;
}

export const RecordatorioPlanFilters: React.FC<RecordatorioPlanFiltersProps> = ({
  filtroActivo,
  onFiltroChange,
  colors,
  refreshing,
}) => {
  const scrollViewRef = useRef<ScrollView>(null);
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const [showRightIndicator, setShowRightIndicator] = useState(true);
  const [showLeftIndicator, setShowLeftIndicator] = useState(false);

  const filtros: { 
    value: 'pendientes' | 'cercanos' | 'vencidos' | 'completados'; 
    label: string; 
    color?: string;
  }[] = [
    { value: 'pendientes', label: 'Pendientes', color: colors.info },
    { value: 'cercanos', label: 'Cercanos', color: colors.warning },
    { value: 'vencidos', label: 'Vencidos', color: colors.error },
    { value: 'completados', label: 'Completados', color: colors.success },
  ];

  // ✅ Animación inicial para mostrar que se puede deslizar
  useEffect(() => {
    pulseAnim.setValue(0);
    const pulseSequence = Animated.sequence([
      Animated.delay(500),
      Animated.timing(pulseAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 400, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 0, duration: 400, useNativeDriver: true }),
    ]);
    pulseSequence.start();
  }, [refreshing]);

  // ✅ Detectar si hay más contenido para scroll
  const handleScroll = (event: any) => {
    const { contentOffset, contentSize, layoutMeasurement } = event.nativeEvent;
    const scrollX = contentOffset.x;
    const totalWidth = contentSize.width;
    const viewWidth = layoutMeasurement.width;

    setShowLeftIndicator(scrollX > 10);
    setShowRightIndicator(scrollX < totalWidth - viewWidth - 10);
  };

  const translateX = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 15],
  });

  return (
    <View style={[styles.container, { borderBottomColor: colors.border }]}>
      {/* Indicador izquierdo (fade) */}
      {showLeftIndicator && (
        <View 
          style={[
            styles.fadeIndicator, 
            styles.fadeLeft,
            { backgroundColor: colors.surface }
          ]}
        >
          <Text style={[styles.arrowLeft, { color: colors.textSecondary }]}>‹</Text>
        </View>
      )}

      <ScrollView 
        ref={scrollViewRef}
        horizontal 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
        onScroll={handleScroll}
        scrollEventThrottle={16}
      >
        <Animated.View 
          style={[
            styles.filterGroup,
            { transform: [{ translateX }] }
          ]}
        >
          {filtros.map((filtro) => (
            <TouchableOpacity
              key={filtro.value}
              style={[
                styles.filtroButton,
                { 
                  backgroundColor: filtroActivo === filtro.value 
                    ? (filtro.color || colors.primary)
                    : colors.surface,
                  // ✅ Borde sutil para botones inactivos
                  borderWidth: filtroActivo === filtro.value ? 0 : 1,
                  borderColor: filtroActivo === filtro.value ? 'transparent' : colors.border,
                  // ✅ Sombra sutil para destacar
                  shadowColor: '#000',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: filtroActivo === filtro.value ? 0.15 : 0.05,
                  shadowRadius: 2,
                  elevation: filtroActivo === filtro.value ? 2 : 1,
                }
              ]}
              onPress={() => !refreshing && onFiltroChange(filtro.value)}
              disabled={refreshing}
            >
              <Text 
                style={[
                  styles.filtroText,
                  { 
                    color: filtroActivo === filtro.value 
                      ? '#FFF' 
                      : colors.textSecondary 
                  }
                ]}
              >
                {filtro.label}
              </Text>
            </TouchableOpacity>
          ))}
        </Animated.View>
      </ScrollView>

      {/* Indicador derecho (fade + animación) */}
      {showRightIndicator && (
        <Animated.View 
          style={[
            styles.fadeIndicator, 
            styles.fadeRight,
            { 
              backgroundColor: colors.surface,
              opacity: pulseAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.8, 1],
              }),
            }
          ]}
        >
          <Text style={[styles.arrowRight, { color: colors.textSecondary }]}>›</Text>
        </Animated.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingVertical: 8,
    position: 'relative',
  },
  scrollContent: {
    paddingHorizontal: 12,
  },
  filterGroup: {
    flexDirection: 'row',
    gap: 8,
  },
  filtroButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  filtroText: {
    fontSize: 13,
    fontWeight: '600',
  },
  fadeIndicator: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    width: 40,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  fadeLeft: {
    left: 0,
  },
  fadeRight: {
    right: 0,
  },
  arrowLeft: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  arrowRight: {
    fontSize: 24,
    fontWeight: 'bold',
  },
});
