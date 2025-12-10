// src/screens/PlanDetalleScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useRoute, RouteProp } from '@react-navigation/native';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { ClipboardIcon } from '../components/common/TabIcons'; // ✅ IMPORTAR ICONO
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import planService, { Plan, RecordatorioPlan } from '../services/planService';
import { RecordatorioPlanHeader } from '../components/plans/RecordatorioPlanHeader';
import { RecordatorioPlanCard } from '../components/plans/RecordatorioPlanCard';
import { RecordatorioPlanFormModal } from '../components/plans/RecordatorioPlanFormModal';
import { RecordatorioPlanDetalleModal } from '../components/plans/RecordatorioPlanDetalleModal';
import { UndoToast } from '../components/common/UndoToast';
import { RepeticionToast } from '../components/reminders/RepeticionToast';
import notificationService from '../services/notificationService';
import { PlanDetalleEmptyHint } from '../components/walkthrough/PlanDetalleEmptyHint';
import { CelebrationModal } from '../components/walkthrough/CelebrationModal';

type PlanDetalleScreenParams = {
  idPlan: number;
};

export const PlanDetalleScreen = ({ navigation }: any) => {
  const { colors, fonts } = useTheme();
  const { userInfo } = useAuth();
  const route = useRoute<RouteProp<{ params: PlanDetalleScreenParams }, 'params'>>();
  const idPlan = route.params?.idPlan;

  // Estados
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [recordatorios, setRecordatorios] = useState<RecordatorioPlan[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<'pendientes' | 'cercanos' | 'vencidos' | 'completados'>('pendientes');

  // Modal de recordatorio (EDICIÓN)
  const [modalVisible, setModalVisible] = useState(false);
  const [recordatorioEditar, setRecordatorioEditar] = useState<RecordatorioPlan | null>(null);
  const [modalError, setModalError] = useState<string>('');

  // Modal de detalle (SOLO LECTURA para completados)
  const [modalDetalleVisible, setModalDetalleVisible] = useState(false);
  const [recordatorioDetalle, setRecordatorioDetalle] = useState<RecordatorioPlan | null>(null);

  // ========== Estados para Soft Complete con Toast + Undo ==========
  const [completeToastVisible, setCompleteToastVisible] = useState(false);
  const [recordatorioCompletandoPlan, setRecordatorioCompletandoPlan] = useState<RecordatorioPlan | null>(null);
  const [repeticionToastVisible, setRepeticionToastVisible] = useState(false);
  const [repeticionDataPlan, setRepeticionDataPlan] = useState<{titulo: string; repeticion: string; fechaFormateada: string; idRecordatorioPlan: number} | null>(null);
  const timerCompletarPlanRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Undo Toast (Eliminar)
  const [undoToastVisible, setUndoToastVisible] = useState(false);
  const [recordatorioEliminando, setRecordatorioEliminando] = useState<RecordatorioPlan | null>(null);
  const timerEliminarRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ✅ NUEVO: Estado para controlar si se muestra el hint flotante
  const [showFloatingHint, setShowFloatingHint] = useState(false);
  const [highlightFAB, setHighlightFAB] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  useEffect(() => {
    if (idPlan) {
      loadPlanDetalle();
    }
  }, [idPlan]);

  useEffect(() => {
    if (idPlan) {
      loadRecordatorios();
    }
  }, [idPlan, filtroEstado]);

  useEffect(() => {
    return () => {
      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
      if (timerCompletarPlanRef.current) {
        clearTimeout(timerCompletarPlanRef.current);
      }
    };
  }, []);

  // ✅ MODIFICADO: Detectar si debe mostrar el hint flotante
  useEffect(() => {
    if (!loading && recordatorios.length === 0 && filtroEstado === 'pendientes') {
      // Mostrar hint flotante después de un delay
      const timer = setTimeout(() => {
        setShowFloatingHint(true);
      }, 500);
      return () => clearTimeout(timer);
    } else {
      setShowFloatingHint(false);
    }
  }, [loading, recordatorios.length, filtroEstado]);

  const loadPlanDetalle = async () => {
    if (!userInfo?.alias || !idPlan) return;
    try {
      const data = await planService.getPlanById(userInfo.alias, idPlan);
      setPlan(data);
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo cargar el plan',
        position: 'top',
      });
      navigation.goBack();
    }
  };

  const loadRecordatorios = async () => {
    if (!userInfo?.alias) return;
    try {
      setLoading(true);
      let data: RecordatorioPlan[] = [];
      
      switch (filtroEstado) {
        case 'pendientes':
          data = await planService.getRecordatoriosPendientes(userInfo.alias);
          break;
        case 'cercanos':
          data = await planService.getRecordatoriosCercanos(userInfo.alias);
          break;
        case 'vencidos':
          data = await planService.getRecordatoriosVencidos(userInfo.alias);
          break;
        case 'completados':
          data = await planService.getRecordatoriosCompletados(userInfo.alias);
          break;
      }
      
      setRecordatorios(data.filter(r => r.plan.idPlan === idPlan));
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudieron cargar los recordatorios',
        position: 'top',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await loadPlanDetalle();
    await loadRecordatorios();
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Actualizado',
      position: 'top',
      visibilityTime: 1500,
    });
  };

  const handleCrearEditar = async (recordatorio: any) => {
    if (!userInfo?.alias) return;
    
    setModalError('');
    
    try {
      const recordatorioData = {
        titulo: recordatorio.titulo,
        descripcion: recordatorio.descripcion || '',
        fechaHora: recordatorio.fechaHora,
        tipo: recordatorio.tipo || 'OTRO',
        repetir: recordatorio.repetir || 'NINGUNO',
        notas: recordatorio.notas || '',
        idPlan: idPlan,
      };

      if (recordatorio.idRecordatorioPlan) {
        const actualizado = await planService.updateRecordatorioPlan(
          userInfo.alias,
          recordatorio.idRecordatorioPlan,
          recordatorioData as any
        );
        
        await notificationService.cancelarNotificacionPlan(recordatorio.idRecordatorioPlan);
        await notificationService.programarNotificacionPlan(actualizado);
        
        Toast.show({
          type: 'success',
          text1: '¡Actualizado!',
          text2: 'Recordatorio actualizado',
          position: 'top',
        });
        setModalVisible(false);
        setRecordatorioEditar(null);
      } else {
        // ✅ CREAR - Detectar si es el PRIMER recordatorio
        const esPrimero = recordatorios.length === 0;
        
        const nuevo = await planService.createRecordatorioPlan(
          userInfo.alias,
          recordatorioData as any
        );
        
        await notificationService.programarNotificacionPlan(nuevo);
        
        setModalVisible(false);
        setRecordatorioEditar(null);
        
        // ✅ Si es el primer recordatorio, mostrar celebración
        if (esPrimero) {
          setHighlightFAB(false); // Quitar resaltado del FAB
          setShowCelebration(true); // Mostrar celebración
          
          // Después de 3 segundos, todo vuelve a la normalidad
          setTimeout(() => {
            setShowCelebration(false);
          }, 3000);
        }
        
        Toast.show({
          type: 'success',
          text1: '¡Creado!',
          text2: 'Recordatorio creado',
          position: 'top',
        });
      }
      await loadPlanDetalle();
      await loadRecordatorios();
    } catch (error: any) {
      setModalError(error.message || 'No se pudo guardar el recordatorio');
    }
  };

  // ========== NUEVO FLUJO: Soft Complete con Toast + Undo ==========
  const handleCompletar = (idRecordatorioPlan: number) => {
    const recordatorio = recordatorios.find(r => r.idRecordatorioPlan === idRecordatorioPlan);
    if (!recordatorio) return;
    
    // 1. Actualización optimista: ocultar de la lista inmediatamente
    setRecordatorioCompletandoPlan(recordatorio);
    setRecordatorios(prev => prev.filter(r => r.idRecordatorioPlan !== idRecordatorioPlan));
    
    // 2. Mostrar toast de completado con opción de deshacer
    setCompleteToastVisible(true);
    
    // 3. Iniciar timer de 5 segundos para llamar a la API
    timerCompletarPlanRef.current = setTimeout(() => {
      ejecutarCompletarPlan(recordatorio);
    }, 5000);
  };

  const handleUndoCompletarPlan = () => {
    // Cancelar el timer
    if (timerCompletarPlanRef.current) {
      clearTimeout(timerCompletarPlanRef.current);
      timerCompletarPlanRef.current = null;
    }
    
    // Restaurar el recordatorio a la lista
    if (recordatorioCompletandoPlan) {
      setRecordatorios(prev => [...prev, recordatorioCompletandoPlan].sort((a, b) => 
        new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()
      ));
    }
    
    // Limpiar estados
    setCompleteToastVisible(false);
    setRecordatorioCompletandoPlan(null);
  };

  const handleDismissCompleteToastPlan = () => {
    setCompleteToastVisible(false);
    // El timer ya ejecutará la acción
  };

  const ejecutarCompletarPlan = async (recordatorio: RecordatorioPlan) => {
    if (!userInfo?.alias || !recordatorio.idRecordatorioPlan) return;
    
    const idRecordatorioPlan = recordatorio.idRecordatorioPlan;
    
    try {
      await notificationService.cancelarNotificacionPlan(idRecordatorioPlan);
      
      const completado = await planService.completarRecordatorioPlan(
        userInfo.alias,
        idRecordatorioPlan
      );
      
      // Limpiar estados del toast de completar
      setCompleteToastVisible(false);
      setRecordatorioCompletandoPlan(null);
      
      // Verificar si tiene repetición pendiente
      if (completado.tieneRepeticionPendiente && completado.siguienteFecha && completado.idRecordatorioPlan) {
        // Mostrar toast de repetición encadenado
        setRepeticionDataPlan({
          titulo: completado.titulo,
          repeticion: planService.getRepeticionLabel(completado.repetir || 'NINGUNO'),
          fechaFormateada: planService.formatDateForDisplay(completado.siguienteFecha),
          idRecordatorioPlan: completado.idRecordatorioPlan,
        });
        setRepeticionToastVisible(true);
      } else {
        // Sin repetición: mostrar toast de éxito simple
        Toast.show({
          type: 'success',
          text1: '✅ Completado',
          position: 'top',
        });
        await loadPlanDetalle();
        await loadRecordatorios();
      }
    } catch (error: any) {
      // Error: restaurar el recordatorio a la lista
      setRecordatorios(prev => [...prev, recordatorio].sort((a, b) => 
        new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()
      ));
      setCompleteToastVisible(false);
      setRecordatorioCompletandoPlan(null);
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo completar',
        position: 'top',
      });
    }
  };

  const handleCrearRepeticionPlan = async () => {
    if (!repeticionDataPlan || !userInfo?.alias) return;
    
    setRepeticionToastVisible(false);
    try {
      const siguiente = await planService.crearSiguienteRecordatorioPlan(
        userInfo.alias,
        repeticionDataPlan.idRecordatorioPlan
      );
      
      await notificationService.programarNotificacionPlan(siguiente);
      
      Toast.show({
        type: 'success',
        text1: '✅ Siguiente recordatorio creado',
        text2: 'Se ha programado el próximo recordatorio',
        position: 'top',
        visibilityTime: 3000,
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo crear el siguiente recordatorio',
        position: 'top',
      });
    } finally {
      setRepeticionDataPlan(null);
      await loadPlanDetalle();
      await loadRecordatorios();
    }
  };

  const handleDismissRepeticionToastPlan = () => {
    setRepeticionToastVisible(false);
    setRepeticionDataPlan(null);
    loadPlanDetalle();
    loadRecordatorios();
  };
  // ========== FIN NUEVO FLUJO ==========

  const handleEliminar = (idRecordatorioPlan: number) => {
    if (!userInfo?.alias) return;
    
    const recordatorio = recordatorios.find(r => r.idRecordatorioPlan === idRecordatorioPlan);
    if (!recordatorio) return;

    setRecordatorioEliminando(recordatorio);
    setRecordatorios(prev => prev.filter(r => r.idRecordatorioPlan !== idRecordatorioPlan));
    setUndoToastVisible(true);
    
    timerEliminarRef.current = setTimeout(() => {
      confirmarEliminacion(idRecordatorioPlan);
    }, 5000);
  };

  const confirmarEliminacion = async (idRecordatorioPlan: number) => {
    if (!userInfo?.alias) return;
    
    try {
      await notificationService.cancelarNotificacionPlan(idRecordatorioPlan);
      
      await planService.deleteRecordatorioPlan(userInfo.alias, idRecordatorioPlan);
      setUndoToastVisible(false);
      setRecordatorioEliminando(null);
      
      Toast.show({
        type: 'success',
        text1: 'Eliminado',
        text2: 'Recordatorio eliminado correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
      
      await loadPlanDetalle();
      await loadRecordatorios();
    } catch (error: any) {
      handleUndoEliminar();
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo eliminar',
        position: 'top',
      });
    }
  };

  const handleUndoEliminar = () => {
    if (timerEliminarRef.current) {
      clearTimeout(timerEliminarRef.current);
      timerEliminarRef.current = null;
    }
    
    if (recordatorioEliminando) {
      setRecordatorios(prev => [...prev, recordatorioEliminando]);
    }
    
    setUndoToastVisible(false);
    setRecordatorioEliminando(null);
    
    Toast.show({
      type: 'info',
      text1: 'Cancelado',
      text2: 'Eliminación cancelada',
      position: 'top',
      visibilityTime: 2000,
    });
  };

  // ✅ MODIFICADO: Componente de estado vacío SIN el hint (solo texto)
  const renderEmpty = () => {
    return (
      <View style={styles.emptyContainer}>
        <ClipboardIcon color={colors.textSecondary} size={80} />
        <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
          {filtroEstado === 'pendientes' 
            ? 'No hay recordatorios en este plan' 
            : `No hay recordatorios ${filtroEstado}`}
        </Text>
      </View>
    );
  };

  if (!plan) {
    return (
      <BackgroundPattern>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      </BackgroundPattern>
    );
  }

  return (
    <BackgroundPattern>
      <View style={styles.container}>
        {/* ✅ NUEVO: Overlay opaco cuando el FAB está resaltado */}
        {highlightFAB && (
          <View 
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill, 
              { 
                backgroundColor: 'rgba(0, 0, 0, 0.7)', 
                zIndex: 50,
              }
            ]} 
          />
        )}

        <FlatList
          data={recordatorios}
          keyExtractor={(item) => item.idRecordatorioPlan.toString()}
          ListHeaderComponent={
            <RecordatorioPlanHeader 
              plan={plan} 
              colors={colors} 
              fonts={fonts}
              filtroActivo={filtroEstado}
              onFiltroChange={setFiltroEstado}
              refreshing={refreshing}
            />
          }
          renderItem={({ item }) => (
            <RecordatorioPlanCard
              recordatorio={item}
              onPress={() => {
                if (item.esCompletado) {
                  setRecordatorioDetalle(item);
                  setModalDetalleVisible(true);
                } else {
                  setRecordatorioEditar(item);
                  setModalVisible(true);
                }
              }}
              onCompletar={() => handleCompletar(item.idRecordatorioPlan)}
              onEliminar={() => handleEliminar(item.idRecordatorioPlan)}
              colors={colors}
              fonts={fonts}
            />
          )}
          ListEmptyComponent={!loading ? renderEmpty : null}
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

        {/* ✅ FAB con resaltado cuando highlightFAB = true */}
        <TouchableOpacity
          style={[
            styles.fab,
            {
              backgroundColor: colors.primary,
              zIndex: highlightFAB ? 100 : 1,
              elevation: highlightFAB ? 20 : 5,
              shadowOpacity: highlightFAB ? 0.5 : 0.3,
            },
          ]}
          onPress={() => {
            setRecordatorioEditar(null);
            setModalVisible(true);
            setShowFloatingHint(false);
            setHighlightFAB(false); // ✅ Quitar resaltado al abrir modal
          }}
        >
          <Text style={styles.fabIcon}>+</Text>
        </TouchableOpacity>

        <RecordatorioPlanFormModal
          visible={modalVisible}
          onClose={() => {
            setModalVisible(false);
            setRecordatorioEditar(null);
            setModalError('');
          }}
          onSubmit={handleCrearEditar}
          recordatorio={recordatorioEditar}
          errorMessage={modalError}
          colors={colors}
          fonts={fonts}
        />

        <RecordatorioPlanDetalleModal
          visible={modalDetalleVisible}
          onClose={() => {
            setModalDetalleVisible(false);
            setRecordatorioDetalle(null);
          }}
          recordatorio={recordatorioDetalle}
          colors={colors}
          fonts={fonts}
        />

        {/* Toast de Completar con Undo */}
        <UndoToast
          visible={completeToastVisible}
          message={`"${recordatorioCompletandoPlan?.titulo || 'Recordatorio'}" completado`}
          onUndo={handleUndoCompletarPlan}
          onDismiss={handleDismissCompleteToastPlan}
          type="complete"
          colors={colors}
          fonts={fonts}
        />

        {/* Toast de Repetición */}
        <RepeticionToast
          visible={repeticionToastVisible}
          titulo={repeticionDataPlan?.titulo || ''}
          repeticion={repeticionDataPlan?.repeticion || ''}
          fechaFormateada={repeticionDataPlan?.fechaFormateada || ''}
          onCrear={handleCrearRepeticionPlan}
          onDismiss={handleDismissRepeticionToastPlan}
          colors={colors}
          fonts={fonts}
        />

        {/* Toast de Eliminar con Undo */}
        <UndoToast
          visible={undoToastVisible}
          message={`"${recordatorioEliminando?.titulo || 'Recordatorio'}" eliminado`}
          onUndo={handleUndoEliminar}
          onDismiss={() => setUndoToastVisible(false)}
          type="delete"
          colors={colors}
          fonts={fonts}
        />

        {/* ✅ NUEVO: Hint flotante que aparece sobre todo */}
        {showFloatingHint && (
          <PlanDetalleEmptyHint
            visible={true}
            colors={colors}
            fonts={fonts}
            onDismiss={() => {
              setShowFloatingHint(false);
              setHighlightFAB(true); // ✅ Resaltar FAB al cerrar el hint
            }}
          />
        )}

        {/* ✅ NUEVO: Modal de celebración */}
        {showCelebration && (
          <CelebrationModal
            visible={true}
            colors={colors}
            fonts={fonts}
          />
        )}
      </View>
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  listContent: { padding: 16, paddingBottom: 100 },
  emptyContainer: { 
    alignItems: 'center', 
    paddingVertical: 60, 
    gap: 16, // ✅ Espacio entre icono y texto
  },
  emptyText: { 
    fontSize: 16, 
    textAlign: 'center',
    marginTop: 8, // ✅ Margen adicional
  },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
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
