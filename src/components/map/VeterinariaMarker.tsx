// src/components/map/VeterinariaMarker.tsx
import React from 'react';
import { View, StyleSheet } from 'react-native';
import { Marker } from 'react-native-maps';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import type { Veterinaria } from '../../models';

interface VeterinariaMarkerProps {
  veterinaria: Veterinaria;
  seleccionado?: boolean;
  esFavorito?: boolean;
  onPress: (veterinaria: Veterinaria) => void;
}

export const VeterinariaMarker: React.FC<VeterinariaMarkerProps> = ({
  veterinaria,
  seleccionado = false,
  esFavorito = false,
  onPress,
}) => {
  const { colors } = useTheme();

  // Determinar color del marcador
  const getMarkerColor = () => {
    if (seleccionado) return colors.primary; // Azul cuando está seleccionado
    if (esFavorito) return '#FFD700'; // Dorado para favoritos
    return '#E74C3C'; // Rojo por defecto (cruz roja médica)
  };

  const markerColor = getMarkerColor();

  return (
    <Marker
      coordinate={{
        latitude: veterinaria.coordenadas.latitude,
        longitude: veterinaria.coordenadas.longitude,
      }}
      onPress={() => onPress(veterinaria)}
      tracksViewChanges={false} // Optimización: no re-renderizar constantemente
    >
      <View style={styles.markerContainer}>
        {/* Fondo circular del marcador */}
        <View
          style={[
            styles.markerBackground,
            {
              backgroundColor: markerColor,
              shadowColor: markerColor,
            },
          ]}
        >
          {/* Icono de cruz médica */}
          <Icon name="medical" size={18} color="#FFFFFF" />
        </View>

        {/* Indicador de favorito (estrella pequeña arriba) */}
        {esFavorito && (
          <View style={styles.favoriteBadge}>
            <Icon name="star" size={10} color="#FFD700" />
          </View>
        )}

        {/* Punta del marcador (triángulo) */}
        <View
          style={[
            styles.markerTip,
            { borderTopColor: markerColor },
          ]}
        />
      </View>
    </Marker>
  );
};

const styles = StyleSheet.create({
  markerContainer: {
    alignItems: 'center',
  },
  markerBackground: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#FFFFFF',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 5,
  },
  markerTip: {
    width: 0,
    height: 0,
    backgroundColor: 'transparent',
    borderStyle: 'solid',
    borderLeftWidth: 6,
    borderRightWidth: 6,
    borderTopWidth: 8,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    marginTop: -1,
  },
  favoriteBadge: {
    position: 'absolute',
    top: -4,
    right: -4,
    width: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#FFD700',
  },
});
