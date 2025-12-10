// src/components/map/VeterinariaCard.tsx
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Linking, Animated, Easing } from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import type { Veterinaria } from '../../models';

interface VeterinariaCardProps {
  veterinaria: Veterinaria;
  esFavorito: boolean;
  onPressFavorito: () => void;
  onPressCard: () => void;
  onPressDirecciones: () => void;
}

export const VeterinariaCard: React.FC<VeterinariaCardProps> = ({
  veterinaria,
  esFavorito,
  onPressFavorito,
  onPressCard,
  onPressDirecciones,
}) => {
  const { colors, fonts } = useTheme();

  // 🔍 LOG 1: Datos completos de la veterinaria al renderizar
  useEffect(() => {
    console.log('🔍 DEBUG VeterinariaCard - Renderizando:', {
      id: veterinaria.id,
      nombre: veterinaria.nombre,
      calificacion: veterinaria.calificacion,
      calificacionType: typeof veterinaria.calificacion,
      totalResenas: veterinaria.totalResenas,
      totalResenasType: typeof veterinaria.totalResenas,
      distancia: veterinaria.distancia,
      distanciaType: typeof veterinaria.distancia,
    });
  }, [veterinaria]);

  // Animación de "tap hint" - Efecto ripple (solo 1 vez al aparecer)
  // Heurística #2 (Mundo Real): Ripple = feedback de TAP (Material Design)
  const rippleScale = useRef(new Animated.Value(0)).current;
  const rippleOpacity = useRef(new Animated.Value(0.6)).current;

  useEffect(() => {
    // Animación de expansión + desvanecimiento (ejecuta solo 1 vez)
    Animated.parallel([
      Animated.timing(rippleScale, {
        toValue: 1.5,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(rippleOpacity, {
        toValue: 0,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Ejecuta solo al montar - animaciones no necesitan estar en deps

  // Función para llamar por teléfono
  const handleLlamar = () => {
    if (veterinaria.telefono) {
      Linking.openURL(`tel:${veterinaria.telefono}`);
    }
  };

  // Formatear distancia
  const formatDistancia = (distancia?: number) => {
    console.log('🔍 DEBUG formatDistancia:', {
      input: distancia,
      type: typeof distancia,
      isNumber: typeof distancia === 'number',
    });
    
    if (!distancia) {
      console.log('✅ formatDistancia retorna NULL');
      return null; // ✅ CORREGIDO: Retornar null en lugar de string vacío
    }
    
    if (distancia < 1) {
      const result = `${(distancia * 1000).toFixed(0)} m`;
      console.log('✅ formatDistancia retorna:', result);
      return result;
    }
    
    const result = `${distancia.toFixed(1)} km`;
    console.log('✅ formatDistancia retorna:', result);
    return result;
  };

  // Renderizar estrellas de calificación
  const renderStars = (calificacion?: number) => {
    console.log('🔍 DEBUG renderStars:', {
      input: calificacion,
      type: typeof calificacion,
      isNumber: typeof calificacion === 'number',
    });
    
    if (!calificacion) {
      console.log('✅ renderStars retorna NULL');
      return null;
    }
    
    const fullStars = Math.floor(calificacion);
    const hasHalfStar = calificacion % 1 >= 0.5;
    
    console.log('✅ renderStars rendering:', { fullStars, hasHalfStar });

    return (
      <View style={styles.starsContainer}>
        {[...Array(5)].map((_, index) => {
          if (index < fullStars) {
            return <Icon key={index} name="star" size={14} color="#FFD700" />;
          } else if (index === fullStars && hasHalfStar) {
            return <Icon key={index} name="star-half" size={14} color="#FFD700" />;
          } else {
            return <Icon key={index} name="star-outline" size={14} color="#BDC3C7" />;
          }
        })}
        <Text style={[styles.ratingText, { color: colors.textSecondary }]}>
          {calificacion.toFixed(1)}
        </Text>
      </View>
    );
  };

  return (
    <View style={[styles.cardContainer, { backgroundColor: colors.surface, shadowColor: colors.shadow }]}>
      <TouchableOpacity
        style={styles.cardContent}
        onPress={onPressCard}
        activeOpacity={0.7}
      >
        {/* Drag Handle - Indicador visual de bottom sheet */}
        {/* Heurística #4 (Consistencia): Patrón estándar de bottom sheets */}
        <View style={styles.dragHandleContainer}>
          <View style={[styles.dragHandle, { backgroundColor: colors.border }]} />
        </View>

        {/* Tap Hint - Efecto Ripple para indicar que es tocable */}
        {/* Heurística #2 (Mundo Real): Ripple = feedback de TAP (Material Design) */}
        {/* Heurística #1 (Visibilidad): Indica interactividad sin ser invasivo */}
        <View style={styles.tapHintContainer}>
          <Animated.View
            style={[
              styles.ripple,
              {
                backgroundColor: colors.primary,
                transform: [{ scale: rippleScale }],
                opacity: rippleOpacity,
              },
            ]}
          />
        </View>

        {/* Header: Nombre y estado */}
        <View style={styles.header}>
          <View style={styles.titleRow}>
            <Icon name="medical" size={20} color={colors.primary} style={styles.icon} />
            <Text style={[styles.nombre, { color: colors.text, fontSize: fonts.body }]} numberOfLines={1}>
              {veterinaria.nombre}
            </Text>
          </View>
          
          {veterinaria.estaAbierto !== undefined && (
            <View style={[styles.statusBadge, { backgroundColor: veterinaria.estaAbierto ? '#52C17C20' : '#E74C3C20' }]}>
              <View
                style={[
                  styles.statusDot,
                  { backgroundColor: veterinaria.estaAbierto ? '#52C17C' : '#E74C3C' },
                ]}
              />
              <Text
                style={[
                  styles.statusText,
                  { color: veterinaria.estaAbierto ? '#52C17C' : '#E74C3C' },
                ]}
              >
                {veterinaria.estaAbierto ? 'Abierto' : 'Cerrado'}
              </Text>
            </View>
          )}
        </View>

        {/* Dirección */}
        <View style={styles.row}>
          <Icon name="location-outline" size={16} color={colors.textSecondary} />
          <Text style={[styles.direccion, { color: colors.textSecondary }]} numberOfLines={1}>
            {veterinaria.direccion}
          </Text>
        </View>

        {/* 🔍 LOG 2: ANTES de renderizar sección Distancia y Calificación */}
        {(() => {
          const distanciaFormateada = formatDistancia(veterinaria.distancia);
          console.log('🔍 DEBUG ANTES de infoRow:', {
            hasDistancia: !!veterinaria.distancia,
            distanciaValue: veterinaria.distancia,
            distanciaFormateada,
            hasCalificacion: !!veterinaria.calificacion,
            calificacionValue: veterinaria.calificacion,
            hasTotalResenas: veterinaria.totalResenas !== undefined,
            totalResenasValue: veterinaria.totalResenas,
            shouldShowResenas: typeof veterinaria.totalResenas === 'number' && veterinaria.totalResenas > 0,
            willRenderInfoRow: !!(veterinaria.distancia || veterinaria.calificacion),
          });
          return null;
        })()}

        {/* Distancia y Calificación - Solo renderizar si hay contenido */}
        {/* Heurística #7 (Minimalismo): No mostrar secciones vacías */}
        {(!!veterinaria.distancia || !!veterinaria.calificacion) && (
          <View style={styles.infoRow}>
            {!!veterinaria.distancia && formatDistancia(veterinaria.distancia) && (
              <View style={styles.distanciaContainer}>
                <Icon name="navigate-outline" size={14} color={colors.primary} />
                <Text style={[styles.distanciaText, { color: colors.primary }]}>
                  {formatDistancia(veterinaria.distancia)}
                </Text>
              </View>
            )}

            {!!veterinaria.calificacion && (
              <>
                {renderStars(veterinaria.calificacion)}
                {typeof veterinaria.totalResenas === 'number' && veterinaria.totalResenas > 0 && (
                  <Text style={[styles.resenasText, { color: colors.textSecondary }]}>
                    {` (${veterinaria.totalResenas})`}
                  </Text>
                )}
              </>
            )}
          </View>
        )}

        {/* Botones de acción */}
        <View style={styles.actionsContainer}>
          {/* Botón Llamar */}
          {veterinaria.telefono && (
            <TouchableOpacity
              style={[styles.actionButton, { backgroundColor: colors.success + '15', borderColor: colors.success }]}
              onPress={handleLlamar}
              activeOpacity={0.7}
            >
              <Icon name="call" size={18} color={colors.success} />
              <Text style={[styles.actionButtonText, { color: colors.success }]}>Llamar</Text>
            </TouchableOpacity>
          )}

          {/* Botón Direcciones */}
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.primary + '15', borderColor: colors.primary }]}
            onPress={onPressDirecciones}
            activeOpacity={0.7}
          >
            <Icon name="navigate" size={18} color={colors.primary} />
            <Text style={[styles.actionButtonText, { color: colors.primary }]}>Ir</Text>
          </TouchableOpacity>

          {/* Botón Favorito */}
          <TouchableOpacity
            style={[
              styles.actionButton,
              {
                backgroundColor: esFavorito ? '#FFD70020' : colors.background,
                borderColor: esFavorito ? '#FFD700' : colors.border,
              },
            ]}
            onPress={onPressFavorito}
            activeOpacity={0.7}
          >
            <Icon name={esFavorito ? 'star' : 'star-outline'} size={18} color={esFavorito ? '#FFD700' : colors.textSecondary} />
            <Text style={[styles.actionButtonText, { color: esFavorito ? '#FFD700' : colors.textSecondary }]}>
              {esFavorito ? 'Guardado' : 'Guardar'}
            </Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    position: 'absolute',
    bottom: 20,
    left: 16,
    right: 16,
    borderRadius: 16,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  cardContent: {
    padding: 16,
    paddingTop: 8, // Reducido para dar espacio al drag handle
  },
  // Drag Handle - Heurística #4 (Consistencia con bottom sheets)
  dragHandleContainer: {
    alignItems: 'center',
    paddingVertical: 8,
    marginBottom: 4,
  },
  dragHandle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    opacity: 0.3,
  },
  // Tap Hint Container - Heurística #2 (Mundo Real: Ripple = TAP)
  tapHintContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    height: 24,
    marginBottom: 8,
  },
  // Ripple - Efecto de expansión que indica "toca aquí"
  // Heurística #1 (Visibilidad del Estado): Muestra interactividad
  ripple: {
    position: 'absolute',
    width: 40,
    height: 40,
    borderRadius: 20,
    opacity: 0.6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  icon: {
    marginRight: 8,
  },
  nombre: {
    fontWeight: '700',
    flex: 1,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    marginRight: 4,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  direccion: {
    fontSize: 13,
    marginLeft: 6,
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    flexWrap: 'wrap',
  },
  distanciaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  distanciaText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 4,
  },
  starsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 6,
  },
  ratingText: {
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  resenasText: {
    fontSize: 11,
  },
  actionsContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
    marginLeft: 6,
  },
});