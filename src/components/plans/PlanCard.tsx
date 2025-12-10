// src/components/plans/PlanCard.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import { Plan } from '../../services/planService';
import { EditIcon, TrashIcon } from '../common/TabIcons';
import { ConfirmModal } from '../common/ConfirmModal';
import { useTheme } from '../../contexts/ThemeContext';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface PlanCardProps {
  plan: Plan;
  onPress: () => void;
  onEditar: () => void;
  onEliminar: () => void;
  colors: any;
  fonts: any;
  index: number;
  showSwipeHint?: boolean;
  swipeHintTrigger?: number;
  highlightNew?: boolean; // ✅ NUEVO
}

export const PlanCard: React.FC<PlanCardProps> = ({
  plan,
  onPress,
  onEditar,
  onEliminar,
  colors,
  fonts,
  index,
  showSwipeHint = true,
  swipeHintTrigger = 0,
  highlightNew = false,
}) => {
  const { colors: themeColors } = useTheme();
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const swipeableRef = useRef<Swipeable>(null);

  // ✅ NUEVO: Animación de resaltado para plan recién creado
  const highlightScale = useSharedValue(1);
  const highlightOpacity = useSharedValue(0);

  useEffect(() => {
    if (highlightNew) {
      // Animación de pulso y brillo
      highlightScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 500, easing: Easing.inOut(Easing.ease) }),
          withTiming(1, { duration: 500, easing: Easing.inOut(Easing.ease) })
        ),
        3, // Repetir 3 veces
        false
      );

      highlightOpacity.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 500 }),
          withTiming(0.3, { duration: 500 })
        ),
        3,
        false
      );
    } else {
      highlightScale.value = 1;
      highlightOpacity.value = 0;
    }
  }, [highlightNew]);

  // ✅ Swipe hint (ya existente)
  useEffect(() => {
    if (index === 0 && showSwipeHint && swipeHintTrigger > 0) {
      const timer = setTimeout(() => {
        swipeableRef.current?.openRight();
        
        setTimeout(() => {
          swipeableRef.current?.close();
        }, 1500);
      }, 500);

      return () => clearTimeout(timer);
    }
  }, [index, showSwipeHint, swipeHintTrigger]); // ✅ Agregado swipeHintTrigger

  const handleEliminarPress = () => {
    setShowDeleteModal(true);
  };

  const handleConfirmDelete = () => {
    setShowDeleteModal(false);
    onEliminar();
  };

  const renderRightActions = () => (
    <View style={styles.actionsContainer}>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: colors.primary }]}
        onPress={onEditar}
      >
        <EditIcon color="#FFF" size={22} />
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.actionButton, { backgroundColor: '#E53935' }]}
        onPress={handleEliminarPress}
      >
        <TrashIcon color="#FFF" size={22} />
      </TouchableOpacity>
    </View>
  );

  const animatedCardStyle = useAnimatedStyle(() => ({
    transform: [{ scale: highlightScale.value }],
  }));

  const animatedHighlightStyle = useAnimatedStyle(() => ({
    opacity: highlightOpacity.value,
  }));

  return (
    <>
      <Swipeable 
        ref={swipeableRef}
        renderRightActions={renderRightActions}
        overshootRight={false}
        friction={2}
      >
        <Animated.View 
          style={[
            animatedCardStyle, 
            { 
              position: 'relative',
              zIndex: highlightNew ? 100 : 1, // ✅ z-index alto cuando está resaltado
            }
          ]}
        >
          {/* ✅ Capa de brillo pulsante */}
          {highlightNew && (
            <Animated.View
              style={[
                StyleSheet.absoluteFill,
                {
                  borderRadius: 16,
                  backgroundColor: colors.primary,
                  zIndex: -1,
                },
                animatedHighlightStyle,
              ]}
            />
          )}

          <TouchableOpacity
            style={[
              styles.card, 
              { 
                backgroundColor: colors.surface, 
                borderColor: highlightNew ? colors.primary : colors.border,
                borderWidth: highlightNew ? 3 : 1,
                // ✅ Sombra más fuerte cuando está resaltado
                shadowColor: '#000',
                shadowOffset: { width: 0, height: highlightNew ? 8 : 2 },
                shadowOpacity: highlightNew ? 0.4 : 0.1,
                shadowRadius: highlightNew ? 12 : 4,
                elevation: highlightNew ? 10 : 3, // ✅ Elevación más alta
              }
            ]}
            onPress={onPress}
            activeOpacity={0.7}
          >
            <View style={styles.cardContent}>
              {/* Icono del plan */}
              <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight + '20' }]}>
                <Text style={styles.icon}>{plan.icono}</Text>
              </View>

              {/* Información del plan */}
              <View style={styles.infoContainer}>
                <Text style={[styles.nombre, { color: colors.text, fontSize: fonts.body }]} numberOfLines={1}>
                  {plan.nombre}
                </Text>
                
                <View style={styles.mascotaRow}>
                  <Text style={[styles.mascotaLabel, { color: colors.textSecondary }]}>🐾</Text>
                  <Text style={[styles.mascotaText, { color: colors.textSecondary }]} numberOfLines={1}>
                    {plan.mascota.nombre}
                  </Text>
                </View>

                {/* Barra de progreso compacta */}
                <View style={styles.progressContainer}>
                  <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          backgroundColor: colors.primary,
                          width: `${plan.porcentajeProgreso}%`,
                        },
                      ]}
                    />
                  </View>
                  <Text style={[styles.progressText, { color: colors.textSecondary }]}>
                    {plan.completados}/{plan.totalRecordatorios}
                  </Text>
                </View>
              </View>

              {/* Badge de porcentaje */}
              <View style={[styles.badgeContainer, { backgroundColor: colors.primaryLight + '30' }]}>
                <Text style={[styles.badgeText, { color: colors.primary }]}>
                  {plan.porcentajeProgreso}%
                </Text>
              </View>
            </View>

            {/* Próximo recordatorio (si existe) */}
            {plan.proximoRecordatorio && (
              <View style={[styles.proximoContainer, { backgroundColor: colors.primaryLight + '10', borderTopColor: colors.border }]}>
                <Text style={[styles.proximoLabel, { color: colors.textSecondary }]}>⏰ Próximo:</Text>
                <Text style={[styles.proximoTitulo, { color: colors.text }]} numberOfLines={1}>
                  {plan.proximoRecordatorio.titulo}
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </Animated.View>
      </Swipeable>

      {/* Modal de confirmación */}
      <ConfirmModal
        visible={showDeleteModal}
        title="¿Eliminar plan?"
        message={`¿Estás seguro de eliminar "${plan.nombre}"? Esto también eliminará todos sus recordatorios.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={handleConfirmDelete}
        onCancel={() => setShowDeleteModal(false)}
        iconType="trash"
        confirmColor={themeColors.error}
      />
    </>
  );
};

const styles = StyleSheet.create({
  card: {
    marginBottom: 12,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
    alignItems: 'center',
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  icon: {
    fontSize: 32,
  },
  infoContainer: {
    flex: 1,
    gap: 6,
  },
  nombre: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  mascotaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  mascotaLabel: {
    fontSize: 14,
  },
  mascotaText: {
    fontSize: 14,
    flex: 1,
  },
  progressContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  progressBarBg: {
    flex: 1,
    height: 6,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeContainer: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginLeft: 8,
  },
  badgeText: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  proximoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 8,
    borderTopWidth: 1,
  },
  proximoLabel: {
    fontSize: 12,
  },
  proximoTitulo: {
    fontSize: 12,
    fontWeight: '600',
    flex: 1,
  },
  actionsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionButton: {
    width: 70,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 12,
    marginLeft: 8,
  },
});
