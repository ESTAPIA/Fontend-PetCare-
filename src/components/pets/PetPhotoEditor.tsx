// src/components/pets/PetPhotoEditor.tsx
import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Image,
  StyleSheet,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { useTheme } from '../../contexts/ThemeContext';
import { CameraIcon } from '../common/TabIcons';
import { ImageViewerModal } from '../profile/ImageViewerModal';
import { PhotoOptionsModal } from '../profile/PhotoOptionsModal';
import Toast from 'react-native-toast-message';

interface PetPhotoEditorProps {
  currentPhotoUrl?: string | null;
  localImageUri: string | null;
  onImageSelected: (uri: string) => void;
}

export const PetPhotoEditor: React.FC<PetPhotoEditorProps> = ({
  currentPhotoUrl,
  localImageUri,
  onImageSelected,
}) => {
  const { colors } = useTheme();
  const [showViewer, setShowViewer] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);

  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Permiso de Cámara',
            message: 'PetCare necesita acceso a tu cámara',
            buttonPositive: 'Aceptar',
            buttonNegative: 'Cancelar',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Error solicitando permiso de cámara:', err);
        return false;
      }
    }
    return true;
  };

  const requestStoragePermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const androidVersion = Platform.Version;
        const permission = androidVersion >= 33 
          ? (PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES as any)
          : PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE;

        const granted = await PermissionsAndroid.request(permission, {
          title: 'Permiso de Galería',
          message: 'PetCare necesita acceso a tus fotos',
          buttonPositive: 'Aceptar',
          buttonNegative: 'Cancelar',
        });
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Error solicitando permiso de almacenamiento:', err);
        return false;
      }
    }
    return true;
  };

  const handleTakePhoto = async () => {
    const hasPermission = await requestCameraPermission();
    if (!hasPermission) {
      Toast.show({
        type: 'error',
        text1: 'Permiso denegado',
        text2: 'Habilita el permiso de cámara en Configuración',
        position: 'top',
      });
      return;
    }

    launchCamera(
      { mediaType: 'photo', quality: 0.8, saveToPhotos: true },
      (response) => {
        if (response.assets && response.assets[0]?.uri) {
          onImageSelected(response.assets[0].uri);
        }
      }
    );
  };

  const handleSelectGallery = async () => {
    const hasPermission = await requestStoragePermission();
    if (!hasPermission) {
      Toast.show({
        type: 'error',
        text1: 'Permiso denegado',
        text2: 'Habilita el permiso de galería en Configuración',
        position: 'top',
      });
      return;
    }

    launchImageLibrary({ mediaType: 'photo', quality: 0.8 }, (response) => {
      if (response.assets && response.assets[0]?.uri) {
        onImageSelected(response.assets[0].uri);
      }
    });
  };

  const displayImage = localImageUri || currentPhotoUrl;

  return (
    <>
      <View style={styles.container}>
        {/* Foto - Toca para ver en grande */}
          <TouchableOpacity
            onPress={() => displayImage ? setShowViewer(true) : setShowOptionsModal(true)}
            activeOpacity={0.7}
          >
          {displayImage ? (
            <Image source={{ uri: displayImage }} style={styles.image} />
          ) : (
            <View style={[styles.imagePlaceholder, {
              backgroundColor: colors.primaryLight + '30',
              borderColor: colors.primary,
            }]}>
              <Text style={styles.imagePlaceholderIcon}>📷</Text>
              <Text style={[styles.imagePlaceholderText, { color: colors.primary }]}>
                Añadir foto
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Badge de cámara */}
        <TouchableOpacity
          style={[styles.badge, {
            backgroundColor: colors.primary,
            borderColor: colors.surface,
          }]}
          onPress={() => setShowOptionsModal(true)}
        >
          <CameraIcon color="#FFF" size={18} />
        </TouchableOpacity>
      </View>

      {/* Modal de opciones */}
      <PhotoOptionsModal
        visible={showOptionsModal}
        onClose={() => setShowOptionsModal(false)}
        onTakePhoto={handleTakePhoto}
        onSelectGallery={handleSelectGallery}
      />

      {/* Visor de imagen */}
      <ImageViewerModal
        visible={showViewer}
        imageUrl={displayImage}
        onClose={() => setShowViewer(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    marginBottom: 24,
    position: 'relative',
  },
  image: {
    width: 120,
    height: 120,
    borderRadius: 60,
  },
  imagePlaceholder: {
    width: 120,
    height: 120,
    borderRadius: 60,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderStyle: 'dashed',
  },
  imagePlaceholderIcon: {
    fontSize: 40,
  },
  imagePlaceholderText: {
    fontSize: 12,
    marginTop: 8,
  },
  badge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
  },
});
