import React from 'react';
import { View, Text, Image, StyleSheet, TouchableOpacity } from 'react-native';
import { Pet } from '../../services/petService';
import { useTheme } from '../../contexts/ThemeContext';
import { colors } from '../../constants/colors';
interface PetCardProps {
  pet: Pet;
  onPress: () => void;
  inGrid?: boolean; // ✅ Nueva prop para identificar si está en grid
}

export const PetCard: React.FC<PetCardProps> = ({ pet, onPress, inGrid = false }) => {
  const { colors, fonts } = useTheme();
  
  const getGenderIcon = () => {
    if (pet.genero === 'Macho') return '♂️';
    if (pet.genero === 'Hembra') return '♀️';
    return '❓';
  };

  return (
    <TouchableOpacity 
      style={[
        styles.card,
        { backgroundColor: colors.surface },
        inGrid && styles.cardGrid
      ]} 
      onPress={onPress} 
      activeOpacity={0.7}
    >
      <View style={[styles.imageContainer, { 
        backgroundColor: colors.primaryLight + '20' 
      }]}>
        {pet.fotoUrl ? (
          <Image source={{ uri: pet.fotoUrl }} style={styles.image} />
        ) : (
          <View style={styles.placeholder}>
            <Text style={styles.placeholderIcon}>
              {pet.especie === 'Perro' ? '🐕' : pet.especie === 'Gato' ? '🐈' : '🐾'}
            </Text>
          </View>
        )}
      </View>
      <View style={styles.info}>
        <View style={styles.header}>
          <Text style={[styles.name, { 
            fontSize: fonts.caption,
            color: colors.text 
          }]} numberOfLines={1}>
            {pet.nombre}
          </Text>
          <Text style={styles.genderIcon}>{getGenderIcon()}</Text>
        </View>
        <Text style={[styles.species, { 
          fontSize: 12,
          color: colors.textSecondary 
        }]}>
          {pet.especie}
        </Text>
        {pet.raza && pet.raza !== 'Desconocido' && (
          <Text style={[styles.breed, { 
            fontSize: 11,
            color: colors.textSecondary 
          }]} numberOfLines={1}>
            {pet.raza}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    width: 110,
    marginRight: 12,
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardGrid: {
    width: '100%', // ✅ En grid ocupa todo el ancho del container
    marginRight: 0, // ✅ Sin margin derecho en grid
    minHeight: 185, // ✅ Altura mínima consistente
  },
  imageContainer: {
    width: '100%',
    height: 110,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderIcon: {
    fontSize: 48,
  },
  info: {
    padding: 8,
    flex: 1,
    justifyContent: 'flex-start',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  name: {
    fontSize: 14,
    fontWeight: 'bold',
    color: colors.text,
    flex: 1,
  },
  genderIcon: {
    fontSize: 14,
    marginLeft: 4,
  },
  species: {
    fontSize: 12,
    color: colors.textSecondary,
    marginBottom: 2,
  },
  breed: {
    fontSize: 11,
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
});
