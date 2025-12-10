import React from 'react';
import { View, Text, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { Recordatorio } from '../../services/reminderService';
import { RecordatorioCard } from './RecordatorioCard';

interface RecordatoriosListProps {
  recordatorios: Recordatorio[];
  loading: boolean;
  refreshing: boolean;
  onRefresh: () => void;
  onCompletar: (id: number) => void;
  onEliminar: (id: number) => void;
  onCardPress: (recordatorio: Recordatorio) => void; // ✅ Cambiado de onEditar
  colors: any;
  fonts: any;
}

export const RecordatoriosList = ({ 
  recordatorios,
  loading,
  refreshing,
  onRefresh,
  onCompletar,
  onEliminar,
  onCardPress, // ✅ Renombrado
  colors,
  fonts
}: RecordatoriosListProps) => {
  const renderRecordatorio = ({ item }: { item: Recordatorio }) => (
    <RecordatorioCard
      recordatorio={item}
      colors={colors}
      fonts={fonts}
      onCompletar={() => onCompletar(item.idRecordatorio!)}
      onEliminar={() => onEliminar(item.idRecordatorio!)}
      onCardPress={() => onCardPress(item)} // ✅ Pasa la función para abrir el modal
    />
  );

  const renderEmpty = () => (
    <View style={[styles.emptyContainer, { backgroundColor: colors.surface }]}>
      <Text style={styles.emptyIcon}>📝</Text>
      <Text style={[styles.emptyTitle, { fontSize: fonts.heading, color: colors.text }]}>
        No hay recordatorios
      </Text>
      <Text style={[styles.emptyText, { fontSize: fonts.body, color: colors.textSecondary }]}>
        Crea tu primer recordatorio usando el botón +
      </Text>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
          Cargando recordatorios...
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      data={recordatorios}
      renderItem={renderRecordatorio}
      keyExtractor={(item) => item.idRecordatorio?.toString() || Math.random().toString()}
      contentContainerStyle={styles.listContent}
      ListEmptyComponent={renderEmpty}
      onRefresh={onRefresh}
      refreshing={refreshing}
      initialNumToRender={10}
      maxToRenderPerBatch={10}
      windowSize={10}
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  loadingText: {
    marginTop: 16,
    fontSize: 14,
  },
  emptyContainer: {
    alignItems: 'center',
    padding: 40,
    borderRadius: 16,
    marginTop: 40,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  emptyTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  emptyText: {
    textAlign: 'center',
  },
});
