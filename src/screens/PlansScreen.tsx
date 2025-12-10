// src/screens/PlansScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import planService, { Plan } from '../services/planService';
import { PlanCard } from '../components/plans/PlanCard';
import { PlanFormModal } from '../components/plans/PlanFormModal';
import { UndoToast } from '../components/common/UndoToast';

export const PlansScreen = ({ navigation }: any) => {
  const { colors, fonts } = useTheme();
  const { userInfo } = useAuth();
  const insets = useSafeAreaInsets();

  // Estados
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [filtroMascota, setFiltroMascota] = useState<number | null>(null);

  // Modal de crear/editar plan
  const [modalVisible, setModalVisible] = useState(false);
  const [planEditar, setPlanEditar] = useState<Plan | null>(null);
  const [modalError, setModalError] = useState<string>('');
  
  // Estado para persistir datos del formulario al ir a crear mascota
  const [pendingPlanData, setPendingPlanData] = useState<{
    nombre: string;
    descripcion: string;
    icono: string;
  } | null>(null);

  // Toast de deshacer eliminación
  const [undoToastVisible, setUndoToastVisible] = useState(false);
  const [planEliminando, setPlanEliminando] = useState<Plan | null>(null);
  const timerEliminarRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ✅ Estados para hint de swipe
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [swipeHintTrigger, setSwipeHintTrigger] = useState(0); // ✅ NUEVO

  useEffect(() => {
    loadPlanes();
  }, [filtroMascota]);

  useEffect(() => {
    return () => {
      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
    };
  }, []);

  const loadPlanes = async () => {
    if (!userInfo?.alias) return;
    try {
      setLoading(true);
      let data: Plan[];
      if (filtroMascota) {
        data = await planService.getPlanesPorMascota(userInfo.alias, filtroMascota);
      } else {
        data = await planService.getPlanes(userInfo.alias);
      }
      setPlanes(data);
      
      // ✅ MODIFICADO: Incrementar trigger para forzar re-animación
      if (data.length > 0) {
        setShowSwipeHint(true);
        setSwipeHintTrigger(prev => prev + 1);
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudieron cargar los planes',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPlanes();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Actualizado',
      text2: '¡Contenido actualizado!',
      position: 'top',
      visibilityTime: 1500,
    });
  };

const handleCrearEditar = async (plan: any) => {
  if (!userInfo?.alias) return;
  
  setModalError('');
  
  try {
    if (plan.idPlan) {
      // ✅ CORREGIDO: Enviar SOLO los campos que el backend acepta
      const planRequest = {
        nombre: plan.nombre,
        descripcion: plan.descripcion || '',
        icono: plan.icono,
        idMascota: plan.mascota?.idMascota || plan.idMascota,
      };
      
      await planService.updatePlan(userInfo.alias, plan.idPlan, planRequest);
      setModalVisible(false);
      setPlanEditar(null);
      Toast.show({
        type: 'success',
        text1: '¡Actualizado!',
        text2: 'Plan actualizado correctamente',
        position: 'top',
      });
    } else {
      // ✅ CORREGIDO: También para crear
      const planRequest = {
        nombre: plan.nombre,
        descripcion: plan.descripcion || '',
        icono: plan.icono,
        idMascota: plan.mascota?.idMascota || plan.idMascota,
      };
      
      await planService.createPlan(userInfo.alias, planRequest);
      setModalVisible(false);
      setPlanEditar(null);
      Toast.show({
        type: 'success',
        text1: '¡Creado!',
        text2: 'Plan creado correctamente',
        position: 'top',
      });
      
      setShowSwipeHint(true);
      setSwipeHintTrigger(prev => prev + 1);
    }
    await loadPlanes();
  } catch (error: any) {
    setModalError(error.message || 'No se pudo guardar el plan');
  }
};



  const handleCardPress = (plan: Plan) => {
    navigation.navigate('PlanDetalle', { idPlan: plan.idPlan });
  };

  const handleEditar = (plan: Plan) => {
    setPlanEditar(plan);
    setModalVisible(true);
  };

  const handleEliminar = (idPlan: number) => {
    if (!userInfo?.alias) return;
    const plan = planes.find(p => p.idPlan === idPlan);
    if (!plan) return;

    setPlanEliminando(plan);
    setPlanes(prev => prev.filter(p => p.idPlan !== idPlan));
    setUndoToastVisible(true);

    timerEliminarRef.current = setTimeout(() => {
      confirmarEliminacion(idPlan);
    }, 5000);
  };

  const confirmarEliminacion = async (idPlan: number) => {
    if (!userInfo?.alias) return;
    try {
      await planService.deletePlan(userInfo.alias, idPlan);
      setUndoToastVisible(false);
      setPlanEliminando(null);
      Toast.show({
        type: 'success',
        text1: 'Eliminado',
        text2: 'Plan eliminado correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error: any) {
      handleUndoEliminar();
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo eliminar el plan',
        position: 'top',
      });
    }
  };

  const handleUndoEliminar = () => {
    if (timerEliminarRef.current) {
      clearTimeout(timerEliminarRef.current);
      timerEliminarRef.current = null;
    }
    if (planEliminando) {
      setPlanes(prev => [...prev, planEliminando]);
    }
    setUndoToastVisible(false);
    setPlanEliminando(null);
    Toast.show({
      type: 'info',
      text1: 'Cancelado',
      text2: 'Eliminación cancelada',
      position: 'top',
      visibilityTime: 2000,
    });
  };

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>🐾</Text>
      <Text style={[styles.emptyTitle, { color: colors.text }]}>No hay planes</Text>
      <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
        Crea tu primer plan para organizar los cuidados de tu mascota
      </Text>
    </View>
  );

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={styles.footer}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  return (
    <BackgroundPattern>
      <View style={styles.container}>
        <View
          style={[
            styles.header,
            {
              paddingTop: insets.top + 12,
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
            },
          ]}
        >
          <View style={styles.headerLeft}>
            <TouchableOpacity onPress={() => navigation.goBack()}>
              <Text style={[styles.backButton, { color: colors.primary }]}>← Volver</Text>
            </TouchableOpacity>
            <Text style={[styles.headerTitle, { fontSize: fonts.heading, color: colors.primary }]}>
              🐾 Mis Planes
            </Text>
          </View>
        </View>

        <FlatList
          data={planes}
          keyExtractor={(item) => item.idPlan.toString()}
          renderItem={({ item, index }) => (
            <PlanCard
              plan={item}
              index={index}
              showSwipeHint={showSwipeHint}
              swipeHintTrigger={swipeHintTrigger} // ✅ NUEVO
              onPress={() => handleCardPress(item)}
              onEditar={() => handleEditar(item)}
              onEliminar={() => handleEliminar(item.idPlan)}
              colors={colors}
              fonts={fonts}
            />
          )}
          ListEmptyComponent={!loading ? renderEmpty : null}
          ListFooterComponent={renderFooter}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={handleRefresh}
              colors={[colors.primary]}
              tintColor={colors.primary}
            />
          }
        />

        <TouchableOpacity
          style={[styles.fab, { backgroundColor: colors.primary }]}
          onPress={() => {
            setPlanEditar(null);
            setModalVisible(true);
          }}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>

        <PlanFormModal
          visible={modalVisible}
          onClose={() => {
            setModalVisible(false);
            setPlanEditar(null);
            setModalError('');
          }}
          onSubmit={handleCrearEditar}
          plan={planEditar}
          errorMessage={modalError}
          colors={colors}
          fonts={fonts}
        />

        <UndoToast
          visible={undoToastVisible}
          message={`"${planEliminando?.nombre || 'Plan'}" eliminado`}
          onUndo={handleUndoEliminar}
          onDismiss={() => setUndoToastVisible(false)}
          colors={colors}
          fonts={fonts}
        />
      </View>
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: { gap: 8 },
  backButton: { fontSize: 16, fontWeight: '600' },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  listContent: { padding: 16, paddingBottom: 100 },
  emptyContainer: { alignItems: 'center', paddingTop: 80, paddingHorizontal: 40 },
  emptyIcon: { fontSize: 80, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  emptyText: { fontSize: 16, textAlign: 'center', lineHeight: 22 },
  footer: { paddingVertical: 20, alignItems: 'center' },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
  },
  fabIcon: { fontSize: 32, color: '#FFF', fontWeight: 'bold' },
});
