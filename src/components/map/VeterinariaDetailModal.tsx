// src/components/map/VeterinariaDetailModal.tsx
import React, { useEffect, useState } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Image,
  Linking,
  Dimensions,
} from 'react-native';
import {
  GestureDetector,
  Gesture,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  Easing,
} from 'react-native-reanimated';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import type { Veterinaria, Review } from '../../models';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 100;

interface VeterinariaDetailModalProps {
  visible: boolean;
  veterinaria: Veterinaria | null;
  esFavorito: boolean;
  onClose: () => void;
  onToggleFavorito: () => void;
  onPressDirecciones: () => void;
}

export const VeterinariaDetailModal: React.FC<VeterinariaDetailModalProps> = ({
  visible,
  veterinaria,
  esFavorito,
  onClose,
  onToggleFavorito,
  onPressDirecciones,
}) => {
  const { colors, fonts } = useTheme();
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);

  // Estado para accordion de horarios
  const [horariosExpandidos, setHorariosExpandidos] = useState(false);

  // Función para formatear distancia
  const formatDistancia = (distancia?: number): string => {
    if (!distancia) return '';
    if (distancia < 1) {
      return `${(distancia * 1000).toFixed(0)} metros`;
    }
    return `${distancia.toFixed(1)} km`;
  };

  // Función para agrupar horarios (implementación básica para Fase 1)
  const agruparHorarios = (horarios: string[]): string[] => {
    // Por ahora retorna los horarios sin procesar
    // Se mejorará en Fase 3
    return horarios;
  };

  // Animación de entrada/salida
  useEffect(() => {
    if (visible && veterinaria) {
      setTimeout(() => {
        translateY.value = withTiming(0, {
          duration: 350,
          easing: Easing.out(Easing.cubic),
        });
        opacity.value = withTiming(1, {
          duration: 300,
          easing: Easing.ease,
        });
      }, 50);
    } else {
      translateY.value = withTiming(SCREEN_HEIGHT, {
        duration: 250,
        easing: Easing.in(Easing.ease),
      });
      opacity.value = withTiming(0, { duration: 200 });
    }
  }, [visible, veterinaria, opacity, translateY]);

  // Gesto de deslizar hacia abajo para cerrar
  const panGesture = Gesture.Pan()
    .onUpdate((event) => {
      if (event.translationY > 0) {
        translateY.value = event.translationY;
      }
    })
    .onEnd((event) => {
      if (event.translationY > DISMISS_THRESHOLD || event.velocityY > 500) {
        translateY.value = withTiming(
          SCREEN_HEIGHT,
          {
            duration: 300,
            easing: Easing.out(Easing.ease),
          },
          (finished) => {
            if (finished) {
              runOnJS(onClose)();
            }
          }
        );
        opacity.value = withTiming(0, { duration: 300 });
      } else {
        translateY.value = withSpring(0, {
          damping: 25,
          stiffness: 400,
          mass: 0.5,
        });
      }
    });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
  }));

  const backdropStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  // Función para llamar
  const handleLlamar = () => {
    if (veterinaria?.telefono) {
      Linking.openURL(`tel:${veterinaria.telefono}`);
    }
  };

  // Función para abrir sitio web
  const handleAbrirWeb = () => {
    if (veterinaria?.sitioWeb) {
      Linking.openURL(veterinaria.sitioWeb);
    }
  };

  // Renderizar estrellas
  const renderStars = (calificacion?: number) => {
    if (!calificacion) return null;
    const fullStars = Math.floor(calificacion);
    const hasHalfStar = calificacion % 1 >= 0.5;

    return (
      <View style={styles.starsContainer}>
        {[...Array(5)].map((_, index) => {
          if (index < fullStars) {
            return <Icon key={index} name="star" size={20} color="#FFD700" />;
          } else if (index === fullStars && hasHalfStar) {
            return <Icon key={index} name="star-half" size={20} color="#FFD700" />;
          } else {
            return <Icon key={index} name="star-outline" size={20} color="#BDC3C7" />;
          }
        })}
      </View>
    );
  };

  if (!veterinaria) return null;

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent
      onRequestClose={onClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={styles.flex}>
        <View style={styles.flex}>
          {/* Backdrop */}
          <Animated.View style={[styles.modalOverlay, backdropStyle]}>
            <TouchableOpacity style={styles.flex} activeOpacity={1} onPress={onClose} />
          </Animated.View>

          {/* Contenido del modal */}
          <Animated.View style={[styles.modalContent, { backgroundColor: colors.surface }, animatedStyle]}>
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.dragIndicatorContainer}>
                <View style={[styles.dragIndicator, { backgroundColor: colors.border }]} />
              </Animated.View>
            </GestureDetector>

            <ScrollView
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Foto de la veterinaria */}
              {veterinaria.foto && (
                <Image source={{ uri: veterinaria.foto }} style={styles.photo} />
              )}

              {/* Header con nombre e icono */}
              <View style={styles.header}>
                <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
                  <Icon name="medical" size={32} color={colors.primary} />
                </View>
                <View style={styles.headerText}>
                  <Text style={[styles.nombre, { color: colors.text, fontSize: fonts.heading }]}>
                    {veterinaria.nombre}
                  </Text>
                  {veterinaria.estaAbierto !== undefined && (
                    <View style={[styles.statusBadge, { backgroundColor: veterinaria.estaAbierto ? '#52C17C20' : '#E74C3C20' }]}>
                      <View style={[styles.statusDot, { backgroundColor: veterinaria.estaAbierto ? '#52C17C' : '#E74C3C' }]} />
                      <Text style={[styles.statusText, { color: veterinaria.estaAbierto ? '#52C17C' : '#E74C3C' }]}>
                        {veterinaria.estaAbierto ? 'Abierto ahora' : 'Cerrado'}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Estadísticas inline */}
              {veterinaria.calificacion && (
                <View style={styles.statsSection}>
                  <View style={styles.statsRow}>
                    {renderStars(veterinaria.calificacion)}
                    <Text style={[styles.rating, { color: colors.text, fontSize: fonts.body }]}>
                      {veterinaria.calificacion.toFixed(1)}
                    </Text>
                    {typeof veterinaria.totalResenas === 'number' && (
                      <>
                        <Text style={[styles.separator, { color: colors.textSecondary }]}> • </Text>
                        <Text style={[styles.reviews, { color: colors.textSecondary }]}>
                          {`${veterinaria.totalResenas} reseñas`}
                        </Text>
                      </>
                    )}
                  </View>
                  {veterinaria.distancia && (
                    <View style={styles.distanceRow}>
                      <Icon name="navigate" size={16} color={colors.primary} />
                      <Text style={[styles.distanceText, { color: colors.textSecondary }]}>
                        A {formatDistancia(veterinaria.distancia)} de tu ubicación
                      </Text>
                    </View>
                  )}
                </View>
              )}

              {/* Reseñas Destacadas */}
              {veterinaria.reviews && veterinaria.reviews.length > 0 && (
                <View style={styles.reviewsSection}>
                  <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fonts.body }]}>
                    💬 Reseñas Destacadas
                  </Text>
                  
                  {veterinaria.reviews.map((review, index) => (
                    <View 
                      key={index} 
                      style={[styles.reviewCard, { backgroundColor: colors.background }]}
                    >
                      {/* Header de la reseña */}
                      <View style={styles.reviewHeader}>
                        <View style={styles.reviewStars}>
                          {renderStars(review.rating)}
                        </View>
                        <Text style={[styles.reviewTime, { color: colors.textSecondary }]}>
                          {review.relativeTimeDescription}
                        </Text>
                      </View>
                      
                      {/* Texto de la reseña */}
                      <Text 
                        style={[styles.reviewText, { color: colors.text }]} 
                        numberOfLines={3}
                      >
                        "{review.text}"
                      </Text>
                      
                      {/* Autor */}
                      <Text style={[styles.reviewAuthor, { color: colors.textSecondary }]}>
                        — {review.authorName}
                      </Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Sin reseñas */}
              {(!veterinaria.reviews || veterinaria.reviews.length === 0) && 
               (!veterinaria.totalResenas || veterinaria.totalResenas === 0) && (
                <View style={styles.noReviewsContainer}>
                  <Icon 
                    name="chatbubbles-outline" 
                    size={48} 
                    color={colors.textSecondary} 
                  />
                  <Text style={[styles.noReviewsText, { color: colors.textSecondary }]}>
                    Aún no hay reseñas para este lugar
                  </Text>
                </View>
              )}

              {/* Contacto */}
              <View style={styles.contactSection}>
                <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fonts.body }]}>
                  📞 Contacto
                </Text>
                
                {/* Botones de acción */}
                <View style={styles.contactButtons}>
                  <TouchableOpacity 
                    style={[styles.contactButton, { backgroundColor: colors.primary + '15' }]}
                    onPress={onPressDirecciones}
                    activeOpacity={0.7}
                  >
                    <Icon name="map-outline" size={20} color={colors.primary} />
                    <Text style={[styles.contactButtonText, { color: colors.primary }]}>
                      Ver mapa
                    </Text>
                  </TouchableOpacity>
                  
                  {veterinaria.sitioWeb && (
                    <TouchableOpacity 
                      style={[styles.contactButton, { backgroundColor: colors.primary + '15' }]}
                      onPress={handleAbrirWeb}
                      activeOpacity={0.7}
                    >
                      <Icon name="open-outline" size={20} color={colors.primary} />
                      <Text style={[styles.contactButtonText, { color: colors.primary }]}>
                        Sitio web
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
                
                {/* Información como texto (no links) */}
                <View style={styles.contactInfo}>
                  <View style={styles.contactInfoRow}>
                    <Icon name="location-outline" size={16} color={colors.textSecondary} />
                    <Text style={[styles.contactInfoText, { color: colors.textSecondary }]}>
                      {veterinaria.direccion}
                    </Text>
                  </View>
                  
                  {veterinaria.telefono && (
                    <View style={styles.contactInfoRow}>
                      <Icon name="call-outline" size={16} color={colors.textSecondary} />
                      <Text style={[styles.contactInfoText, { color: colors.textSecondary }]}>
                        {veterinaria.telefono}
                      </Text>
                    </View>
                  )}
                </View>
              </View>

              {/* Horarios (Accordion) */}
              {veterinaria.horarios && veterinaria.horarios.length > 0 && (
                <View style={styles.section}>
                  <TouchableOpacity 
                    style={styles.accordionHeader}
                    onPress={() => setHorariosExpandidos(!horariosExpandidos)}
                    activeOpacity={0.7}
                  >
                    <Text style={[styles.sectionTitle, { color: colors.text, fontSize: fonts.body }]}>
                      🕐 Horarios
                    </Text>
                    <Icon 
                      name={horariosExpandidos ? "chevron-up" : "chevron-down"} 
                      size={20} 
                      color={colors.textSecondary} 
                    />
                  </TouchableOpacity>
                  
                  {horariosExpandidos && (
                    <View style={styles.horariosContent}>
                      {agruparHorarios(veterinaria.horarios).map((horario, index) => (
                        <View key={index} style={styles.horarioRow}>
                          <Icon name="time-outline" size={16} color={colors.textSecondary} />
                          <Text style={[styles.horarioText, { color: colors.textSecondary }]}>{horario}</Text>
                        </View>
                      ))}
                    </View>
                  )}
                </View>
              )}

            </ScrollView>

            {/* Botones de acción fijos */}
            <View style={[styles.actionsContainer, { borderTopColor: colors.border }]}>
              <TouchableOpacity
                style={[styles.actionButton, { backgroundColor: colors.primary }]}
                onPress={onPressDirecciones}
                activeOpacity={0.8}
              >
                <Icon name="navigate" size={20} color="#FFFFFF" />
                <Text style={styles.actionButtonText}>Cómo llegar</Text>
              </TouchableOpacity>

              {veterinaria.telefono && (
                <TouchableOpacity
                  style={[styles.actionButton, { backgroundColor: colors.success }]}
                  onPress={handleLlamar}
                  activeOpacity={0.8}
                >
                  <Icon name="call" size={20} color="#FFFFFF" />
                  <Text style={styles.actionButtonText}>Llamar</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity
                style={[
                  styles.favoriteButton,
                  {
                    backgroundColor: esFavorito ? '#FFD700' : colors.background,
                    borderColor: esFavorito ? '#FFD700' : colors.border,
                  },
                ]}
                onPress={onToggleFavorito}
                activeOpacity={0.8}
              >
                <Icon name={esFavorito ? 'star' : 'star-outline'} size={24} color={esFavorito ? '#FFFFFF' : colors.textSecondary} />
              </TouchableOpacity>
            </View>
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  flex: { flex: 1 },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    maxHeight: '90%',
  },
  dragIndicatorContainer: {
    alignItems: 'center',
    paddingVertical: 12,
  },
  dragIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  photo: {
    width: '100%',
    height: 200,
    borderRadius: 12,
    marginBottom: 16,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 28,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  headerText: {
    flex: 1,
  },
  nombre: {
    fontWeight: '700',
    marginBottom: 6,
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  starsContainer: {
    flexDirection: 'row',
    marginRight: 8,
  },
  // ✅ FASE 1 - Stats inline
  statsSection: {
    marginBottom: 20,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  rating: {
    fontWeight: '700',
    marginRight: 6,
  },
  separator: {
    marginHorizontal: 6,
  },
  reviews: {
    fontSize: 14,
  },
  distanceRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  distanceText: {
    fontSize: 14,
    marginLeft: 6,
  },
  // ✅ FASE 1 - Sección de contacto
  contactSection: {
    marginBottom: 20,
  },
  contactButtons: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  contactButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  contactButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  contactInfo: {
    gap: 8,
  },
  contactInfoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 8,
  },
  contactInfoText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  // ✅ FASE 1 - Accordion de horarios
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: '700',
    marginBottom: 12,
  },
  accordionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  horariosContent: {
    paddingTop: 8,
    gap: 6,
  },
  horarioRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  horarioText: {
    fontSize: 13,
    marginLeft: 8,
  },
  // ✅ FASE 2 - Reseñas Destacadas
  reviewsSection: {
    marginBottom: 20,
  },
  reviewCard: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 10,
  },
  reviewHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  reviewStars: {
    flexDirection: 'row',
  },
  reviewTime: {
    fontSize: 11,
  },
  reviewText: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 8,
  },
  reviewAuthor: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  noReviewsContainer: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  noReviewsText: {
    fontSize: 14,
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 20,
  },
  actionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    gap: 10,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  actionButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  favoriteButton: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
});