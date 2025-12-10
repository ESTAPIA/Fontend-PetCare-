import React, { useState } from 'react';
import { 
  View, 
  Text, 
  TouchableOpacity, 
  StyleSheet, 
  Image, 
  ActivityIndicator,
  Platform,
  PermissionsAndroid,
} from 'react-native';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import { CameraIcon } from '../common/TabIcons';
import { ImageViewerModal } from './ImageViewerModal';
import { PhotoOptionsModal } from './PhotoOptionsModal';
import { useTheme } from '../../contexts/ThemeContext';
import Toast from 'react-native-toast-message';

interface ProfilePhotoEditorProps {
  photoUrl?: string | null;
  onPhotoChange: (photoUri: string) => Promise<void>;
}

export const ProfilePhotoEditor: React.FC<ProfilePhotoEditorProps> = ({ 
  photoUrl, 
  onPhotoChange 
}) => {
  const { colors } = useTheme();
  const [uploading, setUploading] = useState(false);
  const [showViewer, setShowViewer] = useState(false);
  const [showOptionsModal, setShowOptionsModal] = useState(false);

  // ✅ Solicitar permiso de cámara (Android)
  const requestCameraPermission = async (): Promise<boolean> => {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
          {
            title: 'Permiso de Cámara',
            message: 'PetCare necesita acceso a tu cámara para tomar fotos',
            buttonNeutral: 'Preguntar después',
            buttonNegative: 'Cancelar',
            buttonPositive: 'Aceptar',
          }
        );
        return granted === PermissionsAndroid.RESULTS.GRANTED;
      } catch (err) {
        console.warn('Error solicitando permiso de cámara:', err);
        return false;
      }
    }
    return true; // iOS maneja permisos automáticamente
  };

  const handleTakePhoto = async () => {
    // ✅ Primero solicitar permiso
    const hasPermission = await requestCameraPermission();
    
    if (!hasPermission) {
      Toast.show({
        type: 'error',
        text1: 'Permiso denegado',
        text2: 'Por favor, habilita el permiso de cámara en Configuración',
        position: 'top',
        visibilityTime: 4000,
      });
      return;
    }

    // ✅ Si tiene permiso, abrir cámara
    launchCamera(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 800,
        maxHeight: 800,
        saveToPhotos: true,
      },
      async (response) => {
        if (response.didCancel) {
          console.log('Usuario canceló la cámara');
          return;
        }

        if (response.errorCode) {
          console.error('Error al abrir cámara:', response.errorCode, response.errorMessage);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: response.errorMessage || 'No se pudo abrir la cámara',
            position: 'top',
            visibilityTime: 3000,
          });
          return;
        }

        if (response.assets && response.assets[0]?.uri) {
          await uploadPhoto(response.assets[0].uri);
        }
      }
    );
  };

  const handleSelectPhoto = () => {
    launchImageLibrary(
      {
        mediaType: 'photo',
        quality: 0.8,
        maxWidth: 800,
        maxHeight: 800,
      },
      async (response) => {
        if (response.didCancel) {
          console.log('Usuario canceló selección de imagen');
          return;
        }

        if (response.errorCode) {
          console.error('Error al seleccionar imagen:', response.errorCode);
          Toast.show({
            type: 'error',
            text1: 'Error',
            text2: 'No se pudo seleccionar la imagen',
            position: 'top',
            visibilityTime: 3000,
          });
          return;
        }

        if (response.assets && response.assets[0]?.uri) {
          await uploadPhoto(response.assets[0].uri);
        }
      }
    );
  };

  const uploadPhoto = async (uri: string) => {
    setUploading(true);
    try {
      await onPhotoChange(uri);
    } catch (error) {
      console.error('Error al subir foto:', error);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo actualizar la foto',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <>
      <View style={styles.container}>
        <TouchableOpacity
          style={styles.avatarContainer}
          onPress={() => photoUrl && setShowViewer(true)}
          activeOpacity={photoUrl ? 0.7 : 1}
          disabled={uploading || !photoUrl}
        >
          {photoUrl ? (
            <Image 
              source={{ uri: photoUrl }} 
              style={[styles.avatarImage, uploading && styles.avatarImageUploading]}
            />
          ) : (
            <View style={[styles.placeholder, { backgroundColor: colors.primaryLight + '30' }]}>
              <Text style={styles.avatar}>🐾</Text>
            </View>
          )}

          {uploading && (
            <View style={styles.uploadingOverlay}>
              <ActivityIndicator size="large" color={colors.surface} />
              <Text style={[styles.uploadingText, { color: colors.surface }]}>
                Subiendo...
              </Text>
            </View>
          )}
        </TouchableOpacity>

        {!uploading && (
          <TouchableOpacity
            style={[styles.badge, { 
              backgroundColor: colors.primary,
              borderColor: colors.surface 
            }]}
            onPress={() => setShowOptionsModal(true)}
          >
            <CameraIcon color="#FFF" size={18} />
          </TouchableOpacity>
        )}
      </View>

      <PhotoOptionsModal
        visible={showOptionsModal}
        onClose={() => setShowOptionsModal(false)}
        onTakePhoto={handleTakePhoto}
        onSelectGallery={handleSelectPhoto}
      />

      <ImageViewerModal
        visible={showViewer}
        imageUrl={photoUrl}
        onClose={() => setShowViewer(false)}
      />
    </>
  );
};

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    position: 'relative',
  },
  avatarContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    overflow: 'hidden',
    position: 'relative',
  },
  placeholder: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatar: {
    fontSize: 48,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarImageUploading: {
    opacity: 0.3,
  },
  uploadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  uploadingText: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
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
