// src/components/pets/PetBasicInfoForm.tsx
import React, { useState, useRef, useEffect } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';
import { SpeciesSelectionModal } from './SpeciesSelectionModal';
import { BreedSelectionModal } from './BreedSelectionModal';


interface PetBasicInfoFormProps {
  nombre: string;
  setNombre: (value: string) => void;
  especie: string;
  setEspecie: (value: string) => void;
  especiePersonalizada: boolean;
  setEspeciePersonalizada: (value: boolean) => void;
  especieCustomInput: string;
  setEspecieCustomInput: (value: string) => void;
  raza: string;
  setRaza: (value: string) => void;
  razaPersonalizada: boolean;
  setRazaPersonalizada: (value: boolean) => void;
  razaCustomInput: string;
  setRazaCustomInput: (value: string) => void;
  especies: any[];
  razas: any[];
  fieldErrors: Record<string, string>;
  clearFieldError: (field: string) => void;
}


export const PetBasicInfoForm: React.FC<PetBasicInfoFormProps> = ({
  nombre,
  setNombre,
  especie,
  setEspecie,
  especiePersonalizada,
  setEspeciePersonalizada,
  especieCustomInput,
  setEspecieCustomInput,
  raza,
  setRaza,
  razaPersonalizada,
  setRazaPersonalizada,
  razaCustomInput,
  setRazaCustomInput,
  especies,
  razas,
  fieldErrors,
  clearFieldError,
}) => {
  const { colors, fonts } = useTheme();
  const [showSpeciesModal, setShowSpeciesModal] = useState(false);
  const [showBreedModal, setShowBreedModal] = useState(false);
  const isEspecieDesconocida = especie === 'Desconocido' && !especiePersonalizada;

  // 🎯 Refs para foco automático en campos personalizados
  const especieCustomRef = useRef<TextInput>(null);
  const razaCustomRef = useRef<TextInput>(null);

  // 🎯 Foco automático cuando se activa modo personalizado especie
  useEffect(() => {
    if (especiePersonalizada) {
      // Pequeño delay para asegurar que el campo esté montado
      const timer = setTimeout(() => {
        especieCustomRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [especiePersonalizada]);

  // 🎯 Foco automático cuando se activa modo personalizado raza
  useEffect(() => {
    if (razaPersonalizada) {
      const timer = setTimeout(() => {
        razaCustomRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [razaPersonalizada]);


  return (
    <View>
      {/* Nombre */}
      <Text style={[styles.sectionLabel, { fontSize: fonts.body, color: colors.text }]}>
        Nombre <Text style={[styles.requiredLabel, { color: colors.error }]}>*</Text>
      </Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: fieldErrors.nombre ? colors.error : colors.border,
            color: colors.text,
          },
          fieldErrors.nombre && { borderWidth: 2 },
        ]}
        placeholder="Ej: Max, Luna, Rocky..."
        value={nombre}
        onChangeText={(text) => {
          setNombre(text);
          clearFieldError('nombre');
        }}
        placeholderTextColor={colors.textSecondary}
      />
      {fieldErrors.nombre && (
        <Text style={[styles.errorText, { color: colors.error }]}>{fieldErrors.nombre}</Text>
      )}


      {/* Especie */}
      <View style={styles.labelContainer}>
        <Text style={[styles.sectionLabelInline, { fontSize: fonts.body, color: colors.text }]}>
          Especie <Text style={[styles.requiredLabel, { color: colors.error }]}>*</Text>
        </Text>
        {/* ✏️ Badge indicador de modo personalizado */}
        {especiePersonalizada && (
          <View style={[styles.customBadge, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.customBadgeText, { color: colors.primary }]}>✏️ Personalizado</Text>
          </View>
        )}
      </View>


      {!especiePersonalizada ? (
        <>
          <TouchableOpacity
            style={[
              styles.selectButton,
              {
                backgroundColor: colors.surface,
                borderColor: fieldErrors.especie ? colors.error : colors.border,
              },
              fieldErrors.especie && { borderWidth: 2 },
            ]}
            onPress={() => setShowSpeciesModal(true)}
          >
            <Text
              style={[
                styles.selectButtonText,
                { color: especie ? colors.text : colors.textSecondary },
              ]}
            >
              {especie || 'Selecciona especie'}
            </Text>
          </TouchableOpacity>
          {fieldErrors.especie && (
            <Text style={[styles.errorText, { color: colors.error }]}>{fieldErrors.especie}</Text>
          )}
        </>
      ) : (
        <>
          <TextInput
            ref={especieCustomRef}
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: fieldErrors.especie ? colors.error : colors.primary,
                color: colors.text,
                borderWidth: 1.5,
              },
              fieldErrors.especie && { borderWidth: 2, borderColor: colors.error },
            ]}
            placeholder="Ej: Hurón, Erizo, Chinchilla..."
            value={especieCustomInput}
            onChangeText={(text) => {
              setEspecieCustomInput(text);
              clearFieldError('especie');
            }}
            placeholderTextColor={colors.textSecondary}
            maxLength={50}
          />
          {fieldErrors.especie && (
            <Text style={[styles.errorText, { color: colors.error }]}>{fieldErrors.especie}</Text>
          )}
          <TouchableOpacity
            style={[
              styles.customButton,
              {
                backgroundColor: colors.primaryLight + '20',
                borderColor: colors.primary,
              },
            ]}
            onPress={() => {
              setEspeciePersonalizada(false);
              setEspecieCustomInput('');
              // 🎯 Abrir modal de selección automáticamente
              setTimeout(() => setShowSpeciesModal(true), 100);
            }}
          >
            <Text style={[styles.customButtonText, { color: colors.primary }]}>
              ← Elegir de la lista
            </Text>
          </TouchableOpacity>
        </>
      )}


      {/* Sección de Raza - SOLO SI HAY ESPECIE Y NO ES PERSONALIZADA */}
      {especie && !especiePersonalizada && (
        <>
          <View style={styles.labelContainer}>
            <Text style={[styles.sectionLabelInline, { fontSize: fonts.body, color: colors.text }]}>
              Raza <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
            </Text>
            {/* ✏️ Badge indicador de modo personalizado */}
            {razaPersonalizada && (
              <View style={[styles.customBadge, { backgroundColor: colors.primary + '20' }]}>
                <Text style={[styles.customBadgeText, { color: colors.primary }]}>✏️ Personalizado</Text>
              </View>
            )}
          </View>


          {isEspecieDesconocida ? (
            <>
              <TouchableOpacity
                style={[
                  styles.selectButton,
                  styles.disabledButton,
                  {
                    backgroundColor: colors.border + '20',
                    borderColor: colors.border,
                  },
                ]}
                disabled
              >
                <Text style={[styles.selectButtonText, { color: colors.textSecondary }]}>Desconocido</Text>
              </TouchableOpacity>
              <Text style={[styles.helperText, { color: colors.textSecondary }]}>
                ℹ️ No te preocupes, puedes actualizar esta información después
              </Text>
            </>
          ) : (
            <>
              {!razaPersonalizada ? (
                <>
                  <TouchableOpacity
                    style={[
                      styles.selectButton,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                      },
                    ]}
                    onPress={() => setShowBreedModal(true)}
                  >
                    <Text
                      style={[
                        styles.selectButtonText,
                        { color: raza ? colors.text : colors.textSecondary },
                      ]}
                    >
                      {raza || 'Selecciona raza'}
                    </Text>
                  </TouchableOpacity>
                </>
              ) : (
                <>
                  <TextInput
                    ref={razaCustomRef}
                    style={[
                      styles.input,
                      {
                        backgroundColor: colors.surface,
                        borderColor: colors.primary,
                        color: colors.text,
                        borderWidth: 1.5,
                      },
                    ]}
                    placeholder="Ej: Angora, Cruce de Siamés..."
                    value={razaCustomInput}
                    onChangeText={setRazaCustomInput}
                    placeholderTextColor={colors.textSecondary}
                    maxLength={50}
                  />
                  <TouchableOpacity
                    style={[
                      styles.customButton,
                      {
                        backgroundColor: colors.primaryLight + '20',
                        borderColor: colors.primary,
                      },
                    ]}
                    onPress={() => {
                      setRazaPersonalizada(false);
                      setRazaCustomInput('');
                      // 🎯 Abrir modal de selección automáticamente
                      setTimeout(() => setShowBreedModal(true), 100);
                    }}
                  >
                    <Text style={[styles.customButtonText, { color: colors.primary }]}>
                      ← Elegir de la lista
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </>
          )}
        </>
      )}


      {/* Raza PERSONALIZADA - SOLO SI LA ESPECIE ES PERSONALIZADA */}
      {especiePersonalizada && (
        <>
          <View style={styles.labelContainer}>
            <Text style={[styles.sectionLabelInline, { fontSize: fonts.body, color: colors.text }]}>
              Raza <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
            </Text>
            <View style={[styles.customBadge, { backgroundColor: colors.primary + '20' }]}>
              <Text style={[styles.customBadgeText, { color: colors.primary }]}>✏️ Personalizado</Text>
            </View>
          </View>
          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surface,
                borderColor: colors.primary,
                color: colors.text,
                borderWidth: 1.5,
              },
            ]}
            placeholder="Ej: Angora, Mustela putorius..."
            value={razaCustomInput}
            onChangeText={setRazaCustomInput}
            placeholderTextColor={colors.textSecondary}
            maxLength={50}
          />
          <Text style={[styles.helperText, { color: colors.textSecondary }]}>
            Como tu especie es personalizada, la raza también será personalizada
          </Text>
        </>
      )}


      {/* Modales */}
      <SpeciesSelectionModal
        visible={showSpeciesModal}
        currentValue={especie}
        especies={especies}
        onSelect={(value) => {
          setEspecie(value);
          clearFieldError('especie');
        }}
        onClose={() => setShowSpeciesModal(false)}
        onCustomSpecies={() => {
          setEspeciePersonalizada(true);
          setEspecie('');
          setRaza('');
          setShowSpeciesModal(false);
        }}
      />


      <BreedSelectionModal
        visible={showBreedModal}
        currentValue={raza}
        razas={razas}
        onSelect={(value) => setRaza(value)}
        onClose={() => setShowBreedModal(false)}
        onCustomBreed={() => {
          setRazaPersonalizada(true);
          setRaza('');
          setShowBreedModal(false);
        }}
      />
    </View>
  );
};


const styles = StyleSheet.create({
  sectionLabel: {
    fontWeight: '600',
    marginBottom: 8,
    marginTop: 4,
  },
  // Versión sin margin para usar dentro de labelContainer
  sectionLabelInline: {
    fontWeight: '600',
  },
  requiredLabel: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  optionalLabel: {
    fontSize: 12,
    fontWeight: 'normal',
    fontStyle: 'italic',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    fontSize: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  selectButton: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 8,
  },
  selectButtonText: {
    fontSize: 16,
  },
  disabledButton: {
    opacity: 0.6,
  },
  customButton: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    marginBottom: 20,
  },
  customButtonText: {
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
  errorText: {
    fontSize: 12,
    marginTop: -4,
    marginBottom: 16,
    marginLeft: 4,
  },
  helperText: {
    fontSize: 12,
    fontStyle: 'italic',
    marginBottom: 20,
    marginTop: 4,
  },
  // 🎯 Nuevos estilos para modo personalizado
  labelContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    marginTop: 4,
  },
  customBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  customBadgeText: {
    fontSize: 11,
    fontWeight: '600',
  },
});
