import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

interface PasswordRecoveryStepsProps {
  currentStep: 1 | 2 | 3;
}

/**
 * PasswordRecoverySteps - Indicador visual de progreso para recuperación de contraseña
 * 
 * Heurística Nielsen #1: Visibilidad del Estado del Sistema
 * Muestra claramente en qué paso del proceso está el usuario
 */
export const PasswordRecoverySteps: React.FC<PasswordRecoveryStepsProps> = ({ currentStep }) => {
  const { colors, fonts } = useTheme();

  const steps = [
    { number: 1, label: 'Solicitar' },
    { number: 2, label: 'Verificar' },
    { number: 3, label: 'Restablecer' },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.stepsRow}>
        {steps.map((step, index) => (
          <React.Fragment key={step.number}>
            {/* Paso */}
            <View style={styles.stepItem}>
              <View
                style={[
                  styles.stepCircle,
                  { borderColor: currentStep >= step.number ? colors.primary : colors.border },
                  currentStep >= step.number && { backgroundColor: colors.primary },
                ]}
              >
                <Text
                  style={[
                    styles.stepNumber,
                    { 
                      fontSize: fonts.caption,
                      color: currentStep >= step.number ? '#FFFFFF' : colors.textSecondary 
                    },
                  ]}
                >
                  {step.number}
                </Text>
              </View>
              <Text
                style={[
                  styles.stepLabel,
                  { 
                    fontSize: fonts.caption * 0.9,
                    color: currentStep === step.number ? colors.primary : colors.textSecondary 
                  },
                ]}
              >
                {step.label}
              </Text>
            </View>

            {/* Conector entre pasos */}
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.stepConnector,
                  { backgroundColor: currentStep > step.number ? colors.primary : colors.border },
                ]}
              />
            )}
          </React.Fragment>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 24,
    paddingHorizontal: 16,
  },
  stepsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepItem: {
    alignItems: 'center',
    gap: 6,
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stepNumber: {
    fontWeight: '600',
  },
  stepLabel: {
    fontWeight: '500',
    marginTop: 2,
  },
  stepConnector: {
    flex: 1,
    height: 2,
    marginHorizontal: 8,
    maxWidth: 40,
  },
});