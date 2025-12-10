// src/components/plans/RecordatorioPlanDetalleModal.tsx
import React from 'react';
import { View, Text, StyleSheet, Modal, TouchableOpacity, ScrollView } from 'react-native';
import { RecordatorioPlan } from '../../services/planService';

interface RecordatorioPlanDetalleModalProps {
  visible: boolean;
  onClose: () => void;
  recordatorio: RecordatorioPlan | null;
  colors: any;
  fonts: any;
}

export const RecordatorioPlanDetalleModal: React.FC<RecordatorioPlanDetalleModalProps> = ({
  visible,
  onClose,
  recordatorio,
  colors,
  fonts,
}) => {
  if (!recordatorio) return null;

  const formatearFecha = (fecha: string) => {
    const date = new Date(fecha);
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: 'long',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const tipoLabels: Record<string, string> = {
    COMPRA: 'Compra',
    CITA: 'Cita',
    ADMINISTRATIVO: 'Administrativo',
    MEDICAMENTO: 'Medicamento',
    LIMPIEZA: 'Limpieza',
    OTRO: 'Otro',
  };

  const repetirLabels: Record<string, string> = {
    NINGUNO: 'No se repite',
    DIARIO: 'Diario',
    SEMANAL: 'Semanal',
    MENSUAL: 'Mensual',
    ANUAL: 'Anual',
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={true}
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
          {/* Header */}
          <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <Text style={[styles.headerTitle, { color: colors.text }]}>
              Detalle del Recordatorio
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeButton}>
              <Text style={[styles.closeButtonText, { color: colors.primary }]}>✕</Text>
            </TouchableOpacity>
          </View>

          {/* Contenido */}
          <ScrollView style={styles.content}>
            {/* Título */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Título</Text>
              <Text style={[styles.value, { color: colors.text }]}>{recordatorio.titulo}</Text>
            </View>

            {/* Descripción */}
            {recordatorio.descripcion && (
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Descripción</Text>
                <Text style={[styles.value, { color: colors.text }]}>{recordatorio.descripcion}</Text>
              </View>
            )}

            {/* Fecha y Hora */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Fecha y Hora</Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {formatearFecha(recordatorio.fechaHora)}
              </Text>
            </View>

            {/* Tipo */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Tipo</Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {tipoLabels[recordatorio.tipo] || recordatorio.tipo}
              </Text>
            </View>

            {/* Repetir */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Repetición</Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {repetirLabels[recordatorio.repetir] || recordatorio.repetir}
              </Text>
            </View>

            {/* Notas */}
            {recordatorio.notas && (
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Notas</Text>
                <Text style={[styles.value, { color: colors.text }]}>{recordatorio.notas}</Text>
              </View>
            )}

            {/* Plan */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: colors.textSecondary }]}>Plan</Text>
              <Text style={[styles.value, { color: colors.text }]}>
                {recordatorio.plan.icono} {recordatorio.plan.nombre}
              </Text>
            </View>

            {/* Fecha de completado */}
            {recordatorio.fechaCompletado && (
              <View style={styles.section}>
                <Text style={[styles.label, { color: colors.textSecondary }]}>Completado el</Text>
                <Text style={[styles.value, { color: colors.success }]}>
                  {formatearFecha(recordatorio.fechaCompletado)}
                </Text>
              </View>
            )}

            {/* Badge de completado */}
            <View style={[styles.badge, { backgroundColor: colors.success + '20' }]}>
              <Text style={[styles.badgeText, { color: colors.success }]}>
                ✅ Recordatorio Completado
              </Text>
            </View>
          </ScrollView>

          {/* Footer */}
          <View style={[styles.footer, { borderTopColor: colors.border }]}>
            <TouchableOpacity
              style={[styles.button, { backgroundColor: colors.primary }]}
              onPress={onClose}
            >
              <Text style={styles.buttonText}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '90%',
    maxHeight: '80%',
    borderRadius: 16,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  closeButton: {
    padding: 4,
  },
  closeButtonText: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 16,
  },
  label: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  value: {
    fontSize: 16,
  },
  badge: {
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  badgeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
  },
  button: {
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '600',
  },
});
