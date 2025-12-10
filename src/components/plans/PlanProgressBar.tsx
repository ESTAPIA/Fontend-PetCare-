// src/components/plans/PlanProgressBar.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface PlanProgressBarProps {
  totalRecordatorios: number;
  completados: number;
  porcentaje: number;
  colors: any;
  fonts: any;
}

export const PlanProgressBar: React.FC<PlanProgressBarProps> = ({
  totalRecordatorios,
  completados,
  porcentaje,
  colors,
  fonts,
}) => {
  const pendientes = totalRecordatorios - completados;

  const getProgressColor = (porcentaje: number): string => {
    if (porcentaje === 0) return '#9E9E9E';
    if (porcentaje < 30) return '#E53935';
    if (porcentaje < 70) return '#FB8C00';
    if (porcentaje < 100) return colors.primary;
    return '#4CAF50';
  };

  const progressColor = getProgressColor(porcentaje);

  return (
    <View style={styles.container}>
      {/* Título */}
      <View style={styles.headerRow}>
        <Text style={[styles.title, { color: colors.text }]}>Progreso del Plan</Text>
        <Text style={[styles.percentage, { color: progressColor }]}>
          {porcentaje}%
        </Text>
      </View>

      {/* Barra de progreso */}
      <View style={[styles.progressBarBg, { backgroundColor: colors.border }]}>
        <View
          style={[
            styles.progressBarFill,
            {
              backgroundColor: progressColor,
              width: `${porcentaje}%`,
            },
          ]}
        />
      </View>

      {/* Estadísticas */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={[styles.statNumber, { color: colors.text }]}>{totalRecordatorios}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Total</Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.stat}>
          <Text style={[styles.statNumber, { color: '#4CAF50' }]}>{completados}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Completados</Text>
        </View>

        <View style={[styles.divider, { backgroundColor: colors.border }]} />

        <View style={styles.stat}>
          <Text style={[styles.statNumber, { color: '#FB8C00' }]}>{pendientes}</Text>
          <Text style={[styles.statLabel, { color: colors.textSecondary }]}>Pendientes</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 12,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  percentage: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  progressBarBg: {
    height: 12,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingTop: 8,
  },
  stat: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 22,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 40,
  },
});
