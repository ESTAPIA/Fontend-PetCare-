import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { colors } from '../constants/colors';
import { CustomButton } from '../components/common/CustomButton';
import { PetsList } from '../components/pets/PetsList';
import { PetFormModal } from '../components/pets/PetFormModal';
import { Pet } from '../services/petService';
import petService from '../services/petService';
import { useAuth } from '../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { SwipeableScreen } from '../components/common/SwipeableScreen';
import { useTheme } from '../contexts/ThemeContext';
import { HomeIcon, SettingsIcon } from '../components/common/TabIcons';
import { GuestHero } from '../components/home/GuestHero';
import { DemoCard } from '../components/home/DemoCard';
import { RegistrationCTA } from '../components/home/RegistrationCTA';
import { UserAvatar } from '../components/common/UserAvatar';
import Icon from 'react-native-vector-icons/MaterialIcons';

/**
 * Obtiene el saludo dinámico según la hora del día
 * @param alias - Nombre del usuario
 * @returns Objeto con título, subtítulo e ícono correspondiente
 */
const getGreeting = (alias: string) => {
  const hour = new Date().getHours();
  
  if (hour >= 6 && hour < 12) {
    return {
      title: `¡Buenos días, ${alias}!`,
      subtitle: 'Esperamos que tu día vaya genial',
      icon: 'wb-sunny', // Sol de la mañana
    };
  } else if (hour >= 12 && hour < 19) {
    return {
      title: `¡Buenas tardes, ${alias}!`,
      subtitle: 'Tu compañero en el cuidado de tus mascotas',
      icon: 'wb-cloudy', // Nube de la tarde
    };
  } else {
    return {
      title: `¡Buenas noches, ${alias}!`,
      subtitle: '¿Cómo estuvo tu día?',
      icon: 'nightlight-round', // Luna de la noche
    };
  }
};

export const HomeScreen = ({ navigation }: any) => {
  const { isAuthenticated, userInfo } = useAuth();
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const [showPetModal, setShowPetModal] = useState(false);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

  // 🔍 LOG 1: Estado de autenticación
  console.log('🔍 HomeScreen - isAuthenticated:', isAuthenticated);
  console.log('🔍 HomeScreen - userInfo:', userInfo);
  console.log('🔍 HomeScreen - userInfo.alias:', userInfo?.alias);
  console.log('🔍 HomeScreen - userInfo.fotoPerfil:', userInfo?.fotoPerfil);

  const handleProfilePress = () => {
    console.log('🔍 handleProfilePress - Navegando a Profile');
    navigation.navigate('Profile');
  };

  const handleAddPet = () => {
    setSelectedPet(null);
    setShowPetModal(true);
  };

  const handleEditPet = (pet: Pet) => {
    setSelectedPet(pet);
    setShowPetModal(true);
  };

  const handleDeletePet = async () => {
    if (!selectedPet?.idMascota || !userInfo?.token) return;

    try {
      await petService.deletePet(userInfo.token, selectedPet.idMascota);
      Toast.show({
        type: 'success',
        text1: 'Mascota eliminada',
        text2: 'La mascota se eliminó correctamente',
        position: 'top',
      });
      setShowPetModal(false);
      setRefreshKey(prev => prev + 1);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo eliminar la mascota',
        position: 'top',
      });
    }
  };

  const handlePetSuccess = () => {
    setRefreshKey(prev => prev + 1);
  };

  const onRefresh = React.useCallback(() => {
    setRefreshing(true);
    // Recargar mascotas
    setRefreshKey(prev => prev + 1);
    
    // Simular carga de datos
    setTimeout(() => {
      setRefreshing(false);
      Toast.show({
        type: 'success',
        text1: 'Actualizado',
        text2: '¡Contenido actualizado!',
        position: 'top',
        visibilityTime: 1500,
      });
    }, 1000);
  }, []);

  const handleSwipeLeft = () => {
    // Siempre ir a Chat, sin importar si hay sesión o no
    navigation.navigate('Chat');
  };

  const handleSwipeRight = () => {
    // Desde Inicio no hay tab anterior
  };

  // 🔍 LOG 2: Antes de renderizar
  console.log('🔍 Antes de render - isAuthenticated:', isAuthenticated, 'alias:', userInfo?.alias);
  if (isAuthenticated && userInfo?.alias) {
    console.log('🔍 getGreeting result:', getGreeting(userInfo.alias));
  }

  return (
    <SwipeableScreen 
      onSwipeLeft={handleSwipeLeft}
      enabled={true}
    >
      <BackgroundPattern>
        <View style={styles.container}>
          {/* Header con botón de perfil */}
          <View style={[styles.header, { 
            paddingTop: insets.top + 12,
            backgroundColor: colors.surface,
            borderBottomColor: colors.border,
          }]}>
            <View style={styles.headerLeft}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <HomeIcon color={colors.primary} size={28} />
                <Text style={[styles.headerTitle, { 
                  fontSize: fonts.heading,
                  color: colors.primary 
                }]}>
                  Inicio
                </Text>
              </View>
            </View>
            {isAuthenticated && (
              <UserAvatar
                photoUrl={userInfo?.fotoPerfil}
                alias={userInfo?.alias}
                size={40}
                onPress={handleProfilePress}
                showBorder={true}
              />
            )}
          </View>

          <ScrollView 
            style={styles.scrollView}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.primary]}
                tintColor={colors.primary}
                title="Actualizando..."
                titleColor={colors.textSecondary}
              />
            }
          >
            <View style={styles.content}>
              {isAuthenticated && userInfo?.alias ? (
                <>
                  {/* Saludo dinámico para usuarios autenticados */}
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                    <Icon 
                      name={getGreeting(userInfo.alias).icon} 
                      size={28} 
                      color={colors.primary} 
                    />
                    <Text style={[styles.title, { 
                      fontSize: fonts.title,
                      color: colors.text 
                    }]}>
                      {getGreeting(userInfo.alias).title}
                    </Text>
                  </View>
                  <Text style={[styles.subtitle, { 
                    fontSize: fonts.body,
                    color: colors.textSecondary 
                  }]}>
                    {getGreeting(userInfo.alias).subtitle}
                  </Text>
                </>
              ) : (
                <>
                  {/* Saludo genérico para invitados */}
                  <Text style={[styles.title, { 
                    fontSize: fonts.title,
                    color: colors.text 
                  }]}>
                    Bienvenido
                  </Text>
                  <Text style={[styles.subtitle, { 
                    fontSize: fonts.body,
                    color: colors.textSecondary 
                  }]}>
                    Explora nuestros servicios
                  </Text>
                </>
              )}
              
              {/* Hero Section y CTA solo para invitados */}
              {!isAuthenticated && (
                <>
                  <GuestHero subtitle="Tu asistente de cuidado inteligente" />
                  <RegistrationCTA onRegister={() => navigation.navigate('Iniciar Sesión', { mode: 'register' })} />
                </>
              )}

              {/* ✅ PRIMERO: Sección de Mascotas (solo autenticados) */}
              {isAuthenticated && (
                <PetsList
                  key={refreshKey}
                  onAddPet={handleAddPet}
                  onViewAll={() => navigation.navigate('AllPets')}
                  onEditPet={handleEditPet}
                />
              )}

              {/* ✅ SEGUNDO: Demo Cards - SIEMPRE VISIBLE */}
              <View style={styles.demoSection}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {isAuthenticated ? 'Accesos rápidos' : 'Prueba ahora'}
                </Text>
                <View style={styles.demoCards}>
                  <DemoCard
                    icon="chat-bubble-outline"
                    title="Chat IA"
                    subtitle="Pregunta sobre tu mascota"
                    color={colors.primary}
                    onPress={() => navigation.navigate('Chat')}
                  />
                  <DemoCard
                    icon="location-on"
                    title="Veterinarias"
                    subtitle="Encuentra las más cercanas"
                    color={colors.secondary}
                    onPress={() => navigation.navigate('Mapa')}
                  />
                </View>
              </View>

              {/* ✅ TERCERO: Botón de Configuración - SIEMPRE VISIBLE */}
              <TouchableOpacity
                style={[styles.settingsCard, { backgroundColor: colors.surface }]}
                onPress={() => navigation.navigate('Settings')}
                activeOpacity={0.7}
              >
                <View style={[styles.settingsIconContainer, { 
                  backgroundColor: colors.primaryLight + '30' 
                }]}>
                  <SettingsIcon color={colors.primary} size={28} />
                </View>

                <View style={styles.settingsTextContainer}>
                  <Text style={[styles.settingsTitle, { 
                    fontSize: fonts.body,
                    color: colors.text 
                  }]}>
                    Configuración de Visualización
                  </Text>
                  <Text style={[styles.settingsSubtitle, { 
                    fontSize: fonts.caption,
                    color: colors.textSecondary 
                  }]}>
                    Tamaño de letra, modo oscuro y más
                  </Text>
                </View>
                <Text style={[styles.settingsArrow, { color: colors.textSecondary }]}>›</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Modal de mascota */}
          <PetFormModal
            visible={showPetModal}
            pet={selectedPet}
            onClose={() => {
              setShowPetModal(false);
              setSelectedPet(null);
            }}
            onSuccess={handlePetSuccess}
            onDelete={selectedPet ? handleDeletePet : undefined}
          />
        </View>
      </BackgroundPattern>
    </SwipeableScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: colors.primary,
  },
  profileButton: {
    padding: 4,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: colors.textSecondary,
    marginBottom: 24,
  },
  banner: {
    backgroundColor: colors.primaryLight + '30',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.primaryLight,
  },
  bannerText: {
    fontSize: 16,
    color: colors.text,
    marginBottom: 16,
    textAlign: 'center',
  },
  loginButton: {
    backgroundColor: colors.primary,
  },
  demoSection: {
    marginTop: 24,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    paddingHorizontal: 16,
  },
  demoCards: {
    flexDirection: 'row',
    paddingHorizontal: 10,
  },
  settingsCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    padding: 20,
    borderRadius: 12,
    marginTop: 8,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  settingsIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: colors.primaryLight + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  settingsTextContainer: {
    flex: 1,
  },
  settingsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 4,
  },
  settingsSubtitle: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  settingsArrow: {
    fontSize: 32,
    color: colors.textSecondary,
    fontWeight: '300',
  },
});
