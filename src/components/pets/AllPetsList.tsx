import React, { useEffect, useState } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  TouchableOpacity, 
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import { PetCard } from './PetCard';
import { Pet } from '../../services/petService';
import petService from '../../services/petService';
import { colors } from '../../constants/colors';
import { useAuth } from '../../navigation/AppNavigator';
import Toast from 'react-native-toast-message';

interface AllPetsListProps {
  onAddPet: () => void;
  onEditPet: (pet: Pet) => void;
  refreshing?: boolean;
  onRefresh?: () => void;
}

export const AllPetsList: React.FC<AllPetsListProps> = ({ 
  onAddPet, 
  onEditPet,
  refreshing = false,
  onRefresh
}) => {
  const { userInfo } = useAuth();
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
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Cargando mascotas...</Text>
      </View>
    );
  }

  if (pets.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyIcon}>🐾</Text>
        <Text style={styles.emptyTitle}>Aún no tienes mascotas</Text>
        <Text style={styles.emptyText}>
          Agrega tu primera mascota para comenzar a gestionar su cuidado
        </Text>
        <TouchableOpacity style={styles.addButton} onPress={onAddPet}>
          <Text style={styles.addButtonText}>+ Añadir mascota</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.wrapper}>
      <ScrollView 
        style={styles.container} 
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
        refreshControl={
          onRefresh ? (
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
              title="Actualizando..."
              titleColor={colors.textSecondary}
            />
          ) : undefined
        }
      >
        <View style={styles.grid}>
          {pets.map((pet) => (
            <View key={pet.idMascota} style={styles.gridItem}>
              <PetCard pet={pet} onPress={() => onEditPet(pet)} inGrid={true} />
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Botón flotante siempre visible abajo a la derecha */}
      <TouchableOpacity style={styles.floatingAddButton} onPress={onAddPet}>
        <Text style={styles.floatingAddIcon}>+</Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    position: 'relative',
  },
  container: {
    flex: 1,
    backgroundColor: 'transparent',
  },
  content: {
    padding: 20,
    paddingTop: 10,
    paddingBottom: 20,
  },
  floatingAddButton: {
    position: 'absolute',
    bottom: 20,
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: colors.primary,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    zIndex: 999,
  },
  floatingAddIcon: {
    fontSize: 32,
    color: colors.surface,
    fontWeight: 'bold',
    lineHeight: 32,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -6,
  },
  gridItem: {
    width: '33.33%',
    paddingHorizontal: 6,
    marginBottom: 12,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: colors.textSecondary,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
    backgroundColor: 'transparent',
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: colors.text,
    marginBottom: 12,
    textAlign: 'center',
  },
  emptyText: {
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  addButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  addButtonText: {
    color: colors.surface,
    fontSize: 16,
    fontWeight: '600',
  },
});
