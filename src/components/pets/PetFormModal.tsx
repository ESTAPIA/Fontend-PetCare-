import React, { useState, useEffect } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  Modal, 
  ScrollView, 
  TouchableOpacity, 
} from 'react-native';
import { CustomButton } from '../common/CustomButton';
import { ConfirmModal } from '../common/ConfirmModal';
import { PetPhotoEditor } from './PetPhotoEditor';
import { PetBasicInfoForm } from './PetBasicInfoForm';
import { PetAdditionalInfoForm } from './PetAdditionalInfoForm';
import { Pet } from '../../services/petService';
import petService from '../../services/petService';
import { useAuth } from '../../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import { useTheme } from '../../contexts/ThemeContext';

interface PetFormModalProps {
  visible: boolean;
  pet?: Pet | null;
  onClose: () => void;
  onSuccess: () => void;
  onDelete?: () => void;
}

export const PetFormModal: React.FC<PetFormModalProps> = ({ 
  visible, 
  pet, 
  onClose, 
  onSuccess, 
  onDelete 
}) => {
  const { userInfo } = useAuth();
  const { colors, fonts } = useTheme();
  const [loading, setLoading] = useState(false);
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  
  // Estados del formulario
  const [nombre, setNombre] = useState('');
  const [especie, setEspecie] = useState('');
  const [especiePersonalizada, setEspeciePersonalizada] = useState(false);
  const [especieCustomInput, setEspecieCustomInput] = useState('');
  const [raza, setRaza] = useState('');
  const [razaPersonalizada, setRazaPersonalizada] = useState(false);
  const [razaCustomInput, setRazaCustomInput] = useState('');
  const [genero, setGenero] = useState('');
  const [peso, setPeso] = useState('');
  const [color, setColor] = useState('');
  const [fechaNacimiento, setFechaNacimiento] = useState<Date | undefined>(undefined);

  // Catálogos
  const [especies, setEspecies] = useState<any[]>([]);
  const [razas, setRazas] = useState<any[]>([]);

  // Cargar especies al montar
  useEffect(() => {
    loadEspecies();
  }, []);

  // Cargar datos de la mascota cuando cambia
  useEffect(() => {
    if (pet) {
      setNombre(pet.nombre);
      setEspecie(pet.especie);
      setEspeciePersonalizada(pet.especiePersonalizada || false);
      setEspecieCustomInput(pet.especiePersonalizada ? pet.especie : '');
      setRaza(pet.raza || '');
      setRazaPersonalizada(pet.razaPersonalizada || false);
      setRazaCustomInput(pet.razaPersonalizada ? pet.raza || '' : '');
      setGenero(pet.genero || '');
      setPeso(pet.peso?.toString() || '');
      setColor(pet.color || '');
      
      if (pet.fechaNacimiento) {
        setFechaNacimiento(new Date(pet.fechaNacimiento));
      } else {
        setFechaNacimiento(undefined);
      }
      
      setImageUri(null);
    } else {
      resetForm();
    }
  }, [pet, visible]);

  // Cargar razas cuando cambia la especie
  useEffect(() => {
    if (especie && !especiePersonalizada) {
      if (especie === 'Desconocido') {
        setRaza('Desconocido');
        setRazaPersonalizada(false);
        setRazas([{ id: null, nombre: 'Desconocido' }]);
      } else {
        loadRazas(especie);
      }
    } else {
      setRazas([]);
    }
  }, [especie, especiePersonalizada]);

  // Cargar especies del catálogo
  const loadEspecies = async () => {
    try {
      const data = await petService.getEspecies();
      if (Array.isArray(data)) {
        setEspecies(data);
      } else {
        setEspecies([]);
      }
    } catch (error) {
      console.error('Error al cargar especies:', error);
      setEspecies([]);
    }
  };

  // Cargar razas del catálogo
  const loadRazas = async (especieNombre: string) => {
    try {
      const data = await petService.getRazas(especieNombre);
      if (Array.isArray(data)) {
        setRazas(data);
      } else {
        setRazas([]);
      }
    } catch (error) {
      console.error('Error al cargar razas:', error);
      setRazas([]);
    }
  };

  // Resetear formulario
  const resetForm = () => {
    setNombre('');
    setEspecie('');
    setEspeciePersonalizada(false);
    setEspecieCustomInput('');
    setRaza('');
    setRazaPersonalizada(false);
    setRazaCustomInput('');
    setGenero('');
    setPeso('');
    setColor('');
    setFechaNacimiento(undefined);
    setImageUri(null);
    setFieldErrors({});
  };

  // Formatear fecha para enviar
  const formatDateToString = (date: Date): string => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  // Limpiar error de un campo específico
  const clearFieldError = (field: string) => {
    setFieldErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[field];
      return newErrors;
    });
  };

  // Cerrar modal
  const handleClose = () => {
    setFieldErrors({});
    onClose();
  };

  // Confirmar eliminación
  const handleDeleteConfirm = () => {
    setShowDeleteModal(false);
    if (onDelete) {
      onDelete();
    }
  };

  // Enviar formulario
  const handleSubmit = async () => {
    setFieldErrors({});
    
    const especieFinal = especiePersonalizada ? especieCustomInput.trim() : especie;
    let razaFinal = razaPersonalizada ? razaCustomInput.trim() : raza;
    
    if (especie === 'Desconocido' && !especiePersonalizada) {
      razaFinal = 'Desconocido';
    }

    // Validación
    const errors: Record<string, string> = {};
    
    if (!nombre.trim()) {
      errors.nombre = 'El nombre es obligatorio';
    }
    
    if (!especieFinal) {
      errors.especie = 'La especie es obligatoria';
    }
    
    if (especiePersonalizada && !especieCustomInput.trim()) {
      errors.especie = 'Debes ingresar el nombre de la especie';
    }

    // Validación del peso (solo si el usuario ingresó un valor)
    if (peso.trim()) {
      const pesoNum = parseFloat(peso.replace(',', '.'));
      
      if (isNaN(pesoNum)) {
        errors.peso = 'Ingresa un valor numérico válido';
      } else if (pesoNum < 0) {
        errors.peso = 'El peso no puede ser negativo';
      } else if (pesoNum === 0) {
        errors.peso = 'El peso debe ser mayor a 0 kg';
      } else if (pesoNum < 0.1) {
        errors.peso = 'El peso mínimo es 0.1 kg';
      } else if (pesoNum > 200) {
        errors.peso = 'El peso no puede exceder 200 kg';
      }
    }

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const petData: Pet = {
        nombre,
        especie: especieFinal,
        especiePersonalizada,
        raza: razaFinal || undefined,
        razaPersonalizada: especie === 'Desconocido' ? false : razaPersonalizada,
        genero: genero || undefined,
        peso: peso ? parseFloat(peso) : undefined,
        color: color || undefined,
        fechaNacimiento: fechaNacimiento ? formatDateToString(fechaNacimiento) : undefined,
      };

      if (pet?.idMascota) {
        await petService.updatePet(userInfo!.token, pet.idMascota, petData, imageUri || undefined);
        Toast.show({ 
          type: 'success', 
          text1: 'Mascota actualizada', 
          position: 'top' 
        });
      } else {
        await petService.createPet(userInfo!.token, petData, imageUri || undefined);
        Toast.show({ 
          type: 'success', 
          text1: 'Mascota creada', 
          position: 'top' 
        });
      }

      resetForm();
      onSuccess();
      onClose();
    } catch (error: any) {
      if (error.validationErrors) {
        setFieldErrors(error.validationErrors);
      } else {
        setFieldErrors({
          general: error.message || 'Ocurrió un error al guardar la mascota'
        });
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Modal visible={visible} animationType="slide" onRequestClose={handleClose}>
        <View style={[styles.container, { backgroundColor: colors.background }]}>
          {/* Header */}
          <View style={[styles.header, { 
            backgroundColor: colors.surface,
            borderBottomColor: colors.border 
          }]}>
            <Text style={[styles.headerTitle, { 
              fontSize: fonts.heading,
              color: colors.text 
            }]}>
              {pet ? 'Editar' : 'Añadir'} Mascota
            </Text>
            <TouchableOpacity onPress={handleClose}>
              <Text style={[styles.closeButton, { color: colors.textSecondary }]}>
                ✕
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
            {/* Foto */}
            <Text style={[styles.sectionLabel, { 
              fontSize: fonts.body,
              color: colors.text 
            }]}>
              Foto <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
            </Text>
            <PetPhotoEditor
              currentPhotoUrl={pet?.fotoUrl}
              localImageUri={imageUri}
              onImageSelected={setImageUri}
            />

            {/* Información básica */}
            <PetBasicInfoForm
              nombre={nombre}
              setNombre={setNombre}
              especie={especie}
              setEspecie={setEspecie}
              especiePersonalizada={especiePersonalizada}
              setEspeciePersonalizada={setEspeciePersonalizada}
              especieCustomInput={especieCustomInput}
              setEspecieCustomInput={setEspecieCustomInput}
              raza={raza}
              setRaza={setRaza}
              razaPersonalizada={razaPersonalizada}
              setRazaPersonalizada={setRazaPersonalizada}
              razaCustomInput={razaCustomInput}
              setRazaCustomInput={setRazaCustomInput}
              especies={especies}
              razas={razas}
              fieldErrors={fieldErrors}
              clearFieldError={clearFieldError}
            />

            {/* Información adicional */}
            <PetAdditionalInfoForm
              genero={genero}
              setGenero={setGenero}
              peso={peso}
              setPeso={setPeso}
              color={color}
              setColor={setColor}
              fechaNacimiento={fechaNacimiento}
              setFechaNacimiento={setFechaNacimiento}
              errorPeso={fieldErrors.peso}
              onPesoChange={(value) => {
                setPeso(value);
                clearFieldError('peso');
              }}
            />

            {/* Panel de errores de validación */}
            {Object.keys(fieldErrors).length > 0 && (
              <View style={[styles.errorPanel, {
                backgroundColor: colors.error + '15',
                borderColor: colors.error
              }]}>
                <Text style={[styles.errorPanelTitle, { color: colors.error }]}>
                  ⚠️ Errores de validación:
                </Text>
                {Object.entries(fieldErrors).map(([field, message]) => (
                  <Text key={field} style={[styles.errorPanelItem, { color: colors.error }]}>
                    • <Text style={styles.errorPanelField}>{field}:</Text> {message}
                  </Text>
                ))}
              </View>
            )}

            {/* BOTONES LADO A LADO */}
            <View style={styles.buttonContainer}>
              {pet && onDelete && (
                <View style={styles.buttonWrapper}>
                  <CustomButton 
                    title="Eliminar" 
                    onPress={() => setShowDeleteModal(true)}
                    variant="outline" 
                    style={[styles.actionButton, { borderColor: colors.error }]} 
                    textStyle={{ color: colors.error }} 
                  />
                </View>
              )}

              <View style={pet && onDelete ? styles.buttonWrapper : styles.fullWidthWrapper}>
                <CustomButton 
                  title={pet ? 'Guardar' : 'Crear Mascota'} 
                  onPress={handleSubmit} 
                  loading={loading} 
                  style={styles.actionButton} 
                />
              </View>
            </View>

            <View style={styles.bottomSpacer} />
          </ScrollView>
        </View>
      </Modal>

      {/* Modal de confirmación de eliminación */}
      <ConfirmModal
        visible={showDeleteModal}
        title={`¿Eliminar a ${pet?.nombre}?`}
        message={`Esta acción no se puede deshacer. Se eliminarán todos los datos, planes y recordatorios asociados a ${pet?.nombre}.`}
        confirmText="Eliminar"
        cancelText="Cancelar"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setShowDeleteModal(false)}
        icon="🗑️"
        confirmColor={colors.error}
      />
    </>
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
    padding: 20, 
    borderBottomWidth: 1,
    paddingTop: 12,
  },
  headerTitle: { 
    fontWeight: 'bold',
  },
  closeButton: { 
    fontSize: 24,
  },
  content: { 
    flex: 1, 
    padding: 20,
  },
  sectionLabel: {
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  optionalLabel: {
    fontSize: 12,
    fontWeight: 'normal',
    fontStyle: 'italic',
  },
  bottomSpacer: {
    height: 40,
  },
  errorPanel: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  errorPanelTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  errorPanelItem: {
    fontSize: 14,
    lineHeight: 20,
  },
  errorPanelField: {
    fontWeight: 'bold',
  },
  // Estilos nuevos para botones
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 8,
    marginBottom: 12,
  },
  buttonWrapper: {
    flex: 1,
  },
  fullWidthWrapper: {
    width: '100%',
  },
  actionButton: {
    marginTop: 0,
    marginBottom: 0,
  },
});