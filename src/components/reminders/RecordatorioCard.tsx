import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Recordatorio } from '../../services/reminderService';
import { TrashIcon } from '../../components/common/TabIcons'; // ✅ Importar el nuevo ícono

interface RecordatorioCardProps {
  recordatorio: Recordatorio;
  colors: any;
  fonts: any;
  onCompletar: () => void;
  onEliminar: () => void;
  onCardPress: () => void;
}

export const RecordatorioCard = React.memo(({
  recordatorio,
  colors,
  fonts,
  onCompletar,
  onEliminar,
  onCardPress
}: RecordatorioCardProps) => {
  
  const getEstadoColor = () => {
    if (recordatorio.esCompletado) return colors.success;
    if (recordatorio.esVencido) return colors.error;
    if (recordatorio.esCercano) return colors.warning;
    if (recordatorio.esPendiente) return colors.info;
    return colors.textSecondary;
  };

  const getEstadoLabel = () => {
    if (recordatorio.esCompletado) return '✅ Completado';
    if (recordatorio.esVencido) return '🔴 Vencido';
    if (recordatorio.esCercano) return '🟠 Próximo';
    if (recordatorio.esPendiente) return '🟡 Pendiente';
    return '';
  };

  const getTipoIcon = () => {
    switch (recordatorio.tipo) {
      case 'COMPRA': return '🛒';
      case 'CITA': return '📅';
      case 'ADMINISTRATIVO': return '📋';
      case 'MEDICAMENTO': return '💊';
      case 'LIMPIEZA': return '🧹';
      case 'OTRO': return '📝';
      default: return '📝';
    }
  };

  const formatFecha = (isoDate: string) => {
    try {
      const date = new Date(isoDate);
      const opciones: Intl.DateTimeFormatOptions = {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      };
      return date.toLocaleString('es-ES', opciones);
    } catch {
      return isoDate;
    }
  };

  return (
    <TouchableOpacity 
      style={[styles.card, { backgroundColor: colors.surface }]}
      onPress={onCardPress}
      activeOpacity={0.7}
    >
      {/* Header con tipo e icono */}
      <View style={styles.cardHeader}>
        <View style={styles.tipoContainer}>
          <Text style={styles.tipoIcon}>{getTipoIcon()}</Text>
          <Text style={[styles.tipoText, { color: colors.textSecondary }]}>
            {recordatorio.tipo || 'OTRO'}
          </Text>
        </View>
        <View style={[styles.estadoBadge, { backgroundColor: getEstadoColor() + '20' }]}>
          <Text style={[styles.estadoText, { color: getEstadoColor() }]}>
            {getEstadoLabel()}
          </Text>
        </View>
      </View>

      {/* Título */}
      <Text style={[styles.cardTitle, { fontSize: fonts.body, color: colors.text }]}>
        {recordatorio.titulo}
      </Text>

      {/* Descripción (si existe) */}
      {recordatorio.descripcion && (
        <Text 
          style={[styles.cardDescription, { color: colors.textSecondary }]}
          numberOfLines={2}
        >
          {recordatorio.descripcion}
        </Text>
      )}

      {/* Fecha y hora */}
      <View style={styles.cardFooter}>
        <Text style={[styles.cardDate, { color: colors.textSecondary }]}>
          🕐 {formatFecha(recordatorio.fechaHora)}
        </Text>
        {recordatorio.repetir && recordatorio.repetir !== 'NINGUNO' && (
          <View style={[styles.repeticionBadge, { backgroundColor: colors.primary + '20' }]}>
            <Text style={[styles.repeticionText, { color: colors.primary }]}>
              🔁 {recordatorio.repetir}
            </Text>
          </View>
        )}
      </View>

      {/* ✅ Botones solo si NO está completado */}
      {!recordatorio.esCompletado && (
        <View style={styles.cardActions}>
          <TouchableOpacity
            style={[styles.actionButton, { backgroundColor: colors.success + '20' }]}
            onPress={(e) => {
              e.stopPropagation();
              onCompletar();
            }}
          >
            <Text style={[styles.actionButtonText, { color: colors.success }]}>
              ✓ Completar
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.actionButton, styles.deleteButton, { backgroundColor: colors.error + '20' }]}
            onPress={(e) => {
              e.stopPropagation();
              onEliminar();
            }}
          >
            {/* ✅ NUEVO: Usar TrashIcon en lugar de emoji */}
            <View style={styles.deleteButtonContent}>
              <TrashIcon color={colors.error} size={16} />
              <Text style={[styles.actionButtonText, { color: colors.error, marginLeft: 6 }]}>
                Eliminar
              </Text>
            </View>
          </TouchableOpacity>
        </View>
      )}
    </TouchableOpacity>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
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
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  deleteButton: {
    // ✅ Estilo adicional para el botón de eliminar
  },
  deleteButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionButtonText: {
    fontSize: 13,
    fontWeight: '600',
  },
});
