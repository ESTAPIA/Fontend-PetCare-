import React, { useState } from 'react';
import { View, StyleSheet, RefreshControl } from 'react-native';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { AllPetsList } from '../components/pets/AllPetsList';
import { PetFormModal } from '../components/pets/PetFormModal';
import { Pet } from '../services/petService';
import petService from '../services/petService';
import { useAuth } from '../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { colors } from '../constants/colors';

export const AllPetsScreen = ({ navigation }: any) => {
  const { userInfo } = useAuth();
  const [showPetModal, setShowPetModal] = useState(false);
  const [selectedPet, setSelectedPet] = useState<Pet | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [refreshing, setRefreshing] = useState(false);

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
    setRefreshKey(prev => prev + 1);
    
    setTimeout(() => {
      setRefreshing(false);
      Toast.show({
        type: 'success',
        text1: 'Actualizado',
        text2: '¡Lista actualizada!',
        position: 'top',
        visibilityTime: 1500,
      });
    }, 1000);
  }, []);

  return (
    <BackgroundPattern>
      <View style={styles.container}>
        <AllPetsList
          key={refreshKey}
          onAddPet={handleAddPet}
          onEditPet={handleEditPet}
          refreshing={refreshing}
          onRefresh={onRefresh}
        />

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
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
