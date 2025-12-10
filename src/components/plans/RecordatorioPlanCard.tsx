// src/components/plans/RecordatorioPlanCard.tsx
import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { TrashIcon } from '../common/TabIcons'; // ✅ Importar el ícono
import planService, { RecordatorioPlan } from '../../services/planService';

interface RecordatorioPlanCardProps {
  recordatorio: RecordatorioPlan;
  onPress: () => void;
  onCompletar: () => void;
  onEliminar: () => void;
  colors: any;
  fonts: any;
}

export const RecordatorioPlanCard: React.FC<RecordatorioPlanCardProps> = ({
  recordatorio,
  onPress,
  onCompletar,
  onEliminar,
  colors,
  fonts,
}) => {
  const getEstadoColor = () => {
    if (recordatorio.esCompletado) return '#4CAF50';
    if (recordatorio.esVencido) return '#E53935';
    if (recordatorio.esCercano) return '#FB8C00';
    return colors.textSecondary;
  };

  const getEstadoBadge = () => {
    if (recordatorio.esCompletado) return '✅ Completado';
    if (recordatorio.esVencido) return '🔴 Vencido';
    if (recordatorio.esCercano) return '🟠 Cercano';
    return '🟡 Pendiente';
  };

  const estadoColor = getEstadoColor();

  return (
    <TouchableOpacity
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      {/* Header con icono del tipo y estado */}
      <View style={styles.cardHeader}>
        <View style={styles.tipoContainer}>
          <Text style={styles.tipoIcon}>{planService.getTipoIcon(recordatorio.tipo)}</Text>
          <Text style={[styles.tipoText, { color: colors.textSecondary }]}>
            {recordatorio.tipo || 'OTRO'}
          </Text>
        </View>
        
        <View style={[styles.estadoBadge, { backgroundColor: estadoColor + '20' }]}>
          <Text style={[styles.estadoText, { color: estadoColor }]}>
            {getEstadoBadge()}
          </Text>
        </View>
      </View>

      {/* Título */}
      <Text style={[styles.cardTitle, { fontSize: fonts.body, color: colors.text }]}>
        {recordatorio.titulo}
      </Text>

      {/* Descripción (si existe) */}
      {recordatorio.descripcion && (
        <Text style={[styles.cardDescription, { color: colors.textSecondary }]} numberOfLines={2}>
          {recordatorio.descripcion}
        </Text>
      )}

      {/* Footer: Fecha y Repetición */}
      <View style={styles.cardFooter}>
        <Text style={[styles.cardDate, { color: colors.text }]}>
          ⏰ {planService.formatDateForDisplay(recordatorio.fechaHora)}
        </Text>

        {recordatorio.repetir !== 'NINGUNO' && (
          <View style={[styles.repeticionBadge, { backgroundColor: colors.primary + '15' }]}>
            <Text style={[styles.repeticionText, { color: colors.primary }]}>
              🔁 {planService.getRepeticionLabel(recordatorio.repetir)}
            </Text>
          </View>
        )}
      </View>

      {/* ✅ BOTONES: Completar y Eliminar (solo si NO está completado) */}
      {!recordatorio.esCompletado && (
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.completarButton,
              { backgroundColor: colors.success + '20', borderColor: colors.success },
            ]}
            onPress={(e) => {
              e.stopPropagation();
              onCompletar();
            }}
          >
            <Text style={[styles.actionButtonText, { color: colors.success }]}>✓ Completar</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.actionButton,
              styles.eliminarButton,
              { backgroundColor: colors.error + '15', borderColor: colors.error },
            ]}
            onPress={(e) => {
              e.stopPropagation();
              onEliminar();
            }}
          >
            <TrashIcon size={16} color={colors.error} />
            <Text style={[styles.actionButtonText, { color: colors.error, marginLeft: 4 }]}>
              Eliminar
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  tipoContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  tipoIcon: {
    fontSize: 18,
    marginRight: 6,
  },
  tipoText: {
    fontSize: 12,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  estadoBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  estadoText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardTitle: {
    fontWeight: 'bold',
    marginBottom: 6,
  },
  cardDescription: {
    fontSize: 14,
    marginBottom: 8,
    lineHeight: 18,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardDate: {
    fontSize: 13,
    fontWeight: '500',
  },
  repeticionBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
  },
  repeticionText: {
    fontSize: 11,
    fontWeight: '600',
  },
  cardActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  completarButton: {
    // Estilos específicos si necesitas
  },
  eliminarButton: {
    // Estilos específicos si necesitas
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
