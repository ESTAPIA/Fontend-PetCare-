// src/components/plans/RecordatorioPlanHeader.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { PlanProgressBar } from './PlanProgressBar';
import { RecordatorioPlanFilters } from './RecordatorioPlanFilters';
import { ClipboardCheckIcon } from '../common/TabIcons'; // ✅ IMPORTAR ICONO
import { Plan } from '../../services/planService';

interface RecordatorioPlanHeaderProps {
  plan: Plan;
  colors: any;
  fonts: any;
  filtroActivo: 'pendientes' | 'cercanos' | 'vencidos' | 'completados';
  onFiltroChange: (filtro: 'pendientes' | 'cercanos' | 'vencidos' | 'completados') => void;
  refreshing: boolean;
}

export const RecordatorioPlanHeader: React.FC<RecordatorioPlanHeaderProps> = ({
  plan,
  colors,
  fonts,
  filtroActivo,
  onFiltroChange,
  refreshing,
}) => {
  return (
    <View style={styles.container}>
      {/* Icono del plan */}
      <View style={styles.iconContainer}>
        <Text style={styles.planIcon}>{plan.icono}</Text>
      </View>

      {/* Nombre del plan */}
      <Text style={[styles.planNombre, { color: colors.text, fontSize: fonts.heading }]}>
        {plan.nombre}
      </Text>

      {/* Descripción (opcional) */}
      {plan.descripcion && (
        <Text style={[styles.planDescripcion, { color: colors.textSecondary }]}>
          {plan.descripcion}
        </Text>
      )}

      {/* Info de la mascota */}
      <View style={styles.mascotaInfo}>
        <Text style={[styles.mascotaLabel, { color: colors.textSecondary }]}>Mascota:</Text>
        <Text style={[styles.mascotaNombre, { color: colors.primary }]}>
          {plan.mascota.nombre} ({plan.mascota.especie})
        </Text>
      </View>

      {/* Barra de progreso */}
      <PlanProgressBar
        totalRecordatorios={plan.totalRecordatorios || 0}
        completados={plan.completados || 0}
        porcentaje={plan.porcentajeProgreso || 0}
        colors={colors}
        fonts={fonts}
      />

      {/* Filtros */}
      <View style={styles.filtrosContainer}>
        <RecordatorioPlanFilters
          filtroActivo={filtroActivo}
          onFiltroChange={onFiltroChange}
          colors={colors}
          refreshing={refreshing}
        />
      </View>

      {/* ✅ Título con icono de clipboard */}
      <View style={styles.seccionTituloContainer}>
        <ClipboardCheckIcon color={colors.primary} size={22} />
        <Text style={[styles.seccionTitulo, { color: colors.text }]}>
          Recordatorios del Plan
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: 16,
  },
  iconContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  planIcon: {
    fontSize: 60,
  },
  planNombre: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  planDescripcion: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 16,
  },
  mascotaInfo: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    marginBottom: 16,
  },
  mascotaLabel: {
    fontSize: 16,
  },
  mascotaNombre: {
    fontSize: 16,
    fontWeight: '600',
  },
  filtrosContainer: {
    marginTop: 20,
    marginBottom: 12,
  },
  seccionTituloContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
  },
  seccionTitulo: {
    fontSize: 18,
    fontWeight: 'bold',
  },
});
