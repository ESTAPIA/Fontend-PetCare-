import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, TouchableOpacity } from 'react-native';
import DatePicker from 'react-native-date-picker';
import { GenderSelectionModal } from './GenderSelectionModal';
import { useTheme } from '../../contexts/ThemeContext';

interface PetAdditionalInfoFormProps {
  genero: string;
  setGenero: (value: string) => void;
  peso: string;
  setPeso: (value: string) => void;
  color: string;
  setColor: (value: string) => void;
  fechaNacimiento: Date | undefined;
  setFechaNacimiento: (value: Date | undefined) => void;
  // Props para validación de peso
  errorPeso?: string;
  onPesoChange?: (value: string) => void;
}

export const PetAdditionalInfoForm: React.FC<PetAdditionalInfoFormProps> = ({
  genero,
  setGenero,
  peso,
  setPeso,
  color,
  setColor,
  fechaNacimiento,
  setFechaNacimiento,
  errorPeso,
  onPesoChange,
}) => {
  const { colors, fonts } = useTheme();
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showGenderModal, setShowGenderModal] = useState(false);

  const formatDateDisplay = (date: Date | undefined): string => {
    if (!date) return 'Seleccionar fecha';
    const options: Intl.DateTimeFormatOptions = {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    };
    return date.toLocaleDateString('es-ES', options);
  };

  const getGenderDisplay = () => {
    if (!genero) return 'Selecciona género';
    const genderMap: Record<string, string> = {
      Macho: '♂️ Macho',
      Hembra: '♀️ Hembra',
      Desconocido: '❓ Desconocido',
    };
    return genderMap[genero] || genero;
  };

  return (
    <View>
      {/* Género */}
      <Text style={[styles.sectionLabel, { fontSize: fonts.body, color: colors.text }]}>
        Género <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
      </Text>
      <TouchableOpacity
        style={[
          styles.selectButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
        onPress={() => setShowGenderModal(true)}
      >
        <Text
          style={[
            styles.selectButtonText,
            { color: genero ? colors.text : colors.textSecondary },
          ]}
        >
          {getGenderDisplay()}
        </Text>
      </TouchableOpacity>

      {/* Peso */}
      <Text style={[styles.sectionLabel, { fontSize: fonts.body, color: colors.text }]}>
        Peso (kg) <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
      </Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: errorPeso ? '#ef4444' : colors.border,
            color: colors.text,
          },
        ]}
        placeholder="Ej: 25.5"
        value={peso}
        onChangeText={onPesoChange || setPeso}
        keyboardType="decimal-pad"
        placeholderTextColor={colors.textSecondary}
      />
      {errorPeso && (
        <Text style={styles.errorText}>{errorPeso}</Text>
      )}

      {/* Color */}
      <Text style={[styles.sectionLabel, { fontSize: fonts.body, color: colors.text }]}>
        Color <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
      </Text>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            color: colors.text,
          },
        ]}
        placeholder="Ej: Dorado, Negro, Blanco..."
        value={color}
        onChangeText={setColor}
        placeholderTextColor={colors.textSecondary}
      />

      {/* Fecha de Nacimiento - MODIFICADO */}
      <Text style={[styles.sectionLabel, { fontSize: fonts.body, color: colors.text }]}>
        Fecha de Nacimiento <Text style={[styles.optionalLabel, { color: colors.textSecondary }]}>(opcional)</Text>
      </Text>
      
      <View style={[
        styles.dateInputContainer, 
        { 
          backgroundColor: colors.surface,
          borderColor: colors.border 
        }
      ]}>
        {/* Parte izquierda: Texto clickeable */}
        <TouchableOpacity
          style={styles.dateTouchableArea}
          onPress={() => setShowDatePicker(true)}
        >
          <Text
            style={[
              styles.dateButtonText,
              { color: fechaNacimiento ? colors.text : colors.textSecondary },
            ]}
          >
            {formatDateDisplay(fechaNacimiento)}
          </Text>
        </TouchableOpacity>

        {/* Parte derecha: Botón X (solo si hay fecha) */}
        {fechaNacimiento && (
          <TouchableOpacity
            style={styles.inlineClearButton}
            onPress={() => setFechaNacimiento(undefined)}
            hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
          >
            <Text style={{ color: colors.textSecondary, fontSize: 18, fontWeight: 'bold' }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      <DatePicker
        modal
        open={showDatePicker}
        date={fechaNacimiento || new Date()}
        mode="date"
        title="Selecciona la fecha de nacimiento"
        confirmText="Confirmar"
        cancelText="Cancelar"
        onConfirm={(date) => {
          setShowDatePicker(false);
          setFechaNacimiento(date);
        }}
        onCancel={() => {
          setShowDatePicker(false);
        }}
        maximumDate={new Date()}
        locale="es"
      />

      <GenderSelectionModal
        visible={showGenderModal}
        currentValue={genero}
        onSelect={setGenero}
        onClose={() => setShowGenderModal(false)}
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
  errorText: {
    color: '#ef4444',
    fontSize: 13,
    marginTop: -4,
    marginBottom: 8,
    marginLeft: 4,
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
  // Nuevos estilos para la fecha con la X integrada
  dateInputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 12,
    marginBottom: 12,
    height: 54, // Altura similar al paddingVertical de los inputs
  },
  dateTouchableArea: {
    flex: 1,
    height: '100%',
    justifyContent: 'center',
    paddingHorizontal: 16,
  },
  dateButtonText: {
    fontSize: 16,
  },
  inlineClearButton: {
    paddingHorizontal: 16,
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
});