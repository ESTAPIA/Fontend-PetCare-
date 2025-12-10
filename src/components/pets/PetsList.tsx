import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from 'react-native';
import { PetCard } from './PetCard';
import { Pet } from '../../services/petService';
import petService from '../../services/petService';
import { useAuth } from '../../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../contexts/ThemeContext';

interface PetsListProps {
  onAddPet: () => void;
  onViewAll: () => void;
  onEditPet: (pet: Pet) => void;
}

export const PetsList: React.FC<PetsListProps> = ({ onAddPet, onViewAll, onEditPet }) => {
  const { userInfo } = useAuth();
  const { colors, fonts } = useTheme();
  const [pets, setPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPets();
  }, []);

  const loadPets = async () => {
    if (!userInfo?.token) {
      setLoading(false);
      return;
    }

    try {
      const data = await petService.getPets(userInfo.token);
      setPets(data);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudieron cargar las mascotas',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <Text style={[styles.title, { 
          fontSize: fonts.heading,
          color: colors.text 
        }]}>🐾 Mis Mascotas</Text>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="small" color={colors.primary} />
        </View>
      </View>
    );
  }

  const visiblePets = pets.slice(0, 3);
  const hasMore = pets.length > 3;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={[styles.title, { 
          fontSize: fonts.heading,
          color: colors.text 
        }]}>🐾 Mis Mascotas</Text>
        {hasMore && (
          <TouchableOpacity onPress={onViewAll}>
            <Text style={[styles.viewAllText, { 
              fontSize: fonts.caption,
              color: colors.primary 
            }]}>Ver todas ({pets.length})</Text>
          </TouchableOpacity>
        )}
      </View>

      <ScrollView 
        horizontal 
        showsHorizontalScrollIndicator={false} 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
      >
        {/* Botón de añadir */}
        <TouchableOpacity 
          style={[styles.addCard, { 
            backgroundColor: colors.primaryLight + '30',
            borderColor: colors.primary 
          }]} 
          onPress={onAddPet} 
          activeOpacity={0.7}
        >
          <View style={[styles.addIconContainer, { 
            backgroundColor: colors.primary 
          }]}>
            <Text style={[styles.addIcon, { color: colors.surface }]}>+</Text>
          </View>
          <Text style={[styles.addText, { 
            color: colors.primary,
            fontSize: fonts.caption 
          }]}>Añadir{'\n'}mascota</Text>
        </TouchableOpacity>

        {/* Lista de mascotas */}
        {visiblePets.map((pet) => (
          <PetCard key={pet.idMascota} pet={pet} onPress={() => onEditPet(pet)} />
        ))}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontWeight: 'bold',
  },
  viewAllText: {
    fontWeight: '600',
  },
  scrollView: {
    marginHorizontal: -20,
    paddingHorizontal: 20,
  },
  scrollContent: {
    paddingRight: 20,
  },
  loadingContainer: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  addCard: {
    width: 110,
    height: 185,
    marginRight: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addIconContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
  },
  addIcon: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  addText: {
    fontWeight: '600',
    textAlign: 'center',
  },
});
