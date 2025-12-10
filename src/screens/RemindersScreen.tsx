// src/screens/RemindersScreen.tsx
import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute, RouteProp } from '@react-navigation/native';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { SwipeableScreen } from '../components/common/SwipeableScreen';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../navigation/AppNavigator';
import Toast from 'react-native-toast-message';
import reminderService, { Recordatorio } from '../services/reminderService';
import planService, { Plan } from '../services/planService';
import { RecordatoriosList } from '../components/reminders/RecordatoriosList';
import { RecordatorioFilters } from '../components/reminders/RecordatorioFilters';
import { RecordatorioFormModal } from '../components/reminders/RecordatorioFormModal';
import { RepeticionModal } from '../components/reminders/RepeticionModal';
import { RepeticionToast } from '../components/reminders/RepeticionToast';
import { UndoToast } from '../components/common/UndoToast';
import { ConfirmarCompletarModal } from '../components/reminders/ConfirmarCompletarModal';
import { RecordatorioDetalleModal } from '../components/reminders/RecordatorioDetalleModal';
import { PlanCard } from '../components/plans/PlanCard';
import { PlanFormModal } from '../components/plans/PlanFormModal';
import notificationService from '../services/notificationService';
import { CheckListIcon, CalendarPlanIcon, AlarmIcon, HelpIcon } from '../components/common/TabIcons';
import { usePlansWalkthrough } from '../contexts/PlansWalkthroughContext';
import { TutorialWelcomeModal } from '../components/walkthrough/TutorialWelcomeModal';
import { TapHintTooltip } from '../components/walkthrough/TapHintTooltip';
import { PlanesIntroModal } from '../components/walkthrough/PlanesIntroModal';
import { UserAvatar } from '../components/common/UserAvatar'; // ✅ NUEVO

type TabType = 'recordatorios' | 'planes';

type RemindersScreenParams = {
  filtro?: 'pendientes' | 'cercanos' | 'vencidos' | 'completados';
};

export const RemindersScreen = ({ navigation }: any) => {
  const { colors, fonts } = useTheme();
  const { userInfo } = useAuth();
  const insets = useSafeAreaInsets();
  const route = useRoute<RouteProp<{ params: RemindersScreenParams }, 'params'>>();
  
  const [activeTab, setActiveTab] = useState<TabType>('recordatorios');

  // Estados para recordatorios
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [recordatorios, setRecordatorios] = useState<Recordatorio[]>([]);
  const [filtroEstado, setFiltroEstado] = useState<'pendientes' | 'cercanos' | 'vencidos' | 'completados'>(
    route.params?.filtro || 'pendientes'
  );

  // Estados para modales de recordatorios
  const [modalVisible, setModalVisible] = useState(false);
  const [recordatorioEditar, setRecordatorioEditar] = useState<Recordatorio | null>(null);
  const [recordatorioModalError, setRecordatorioModalError] = useState<string>('');
  const [detalleModalVisible, setDetalleModalVisible] = useState(false);
  const [recordatorioDetalle, setRecordatorioDetalle] = useState<Recordatorio | null>(null);
  const [confirmarCompletarVisible, setConfirmarCompletarVisible] = useState(false);
  const [recordatorioACompletar, setRecordatorioACompletar] = useState<Recordatorio | null>(null);
  const [repeticionModalVisible, setRepeticionModalVisible] = useState(false);
  const [recordatorioCompletado, setRecordatorioCompletado] = useState<Recordatorio | null>(null);
  const [undoToastVisible, setUndoToastVisible] = useState(false);
  const [recordatorioEliminando, setRecordatorioEliminando] = useState<Recordatorio | null>(null);
  const timerEliminarRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Estados para el nuevo flujo de completar (Soft Complete)
  const [completeToastVisible, setCompleteToastVisible] = useState(false);
  const [recordatorioCompletando, setRecordatorioCompletando] = useState<Recordatorio | null>(null);
  const [repeticionToastVisible, setRepeticionToastVisible] = useState(false);
  const [repeticionData, setRepeticionData] = useState<{titulo: string; repeticion: string; fechaFormateada: string; idRecordatorio: number} | null>(null);
  const timerCompletarRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Estados para planes
  const [planes, setPlanes] = useState<Plan[]>([]);
  const [loadingPlanes, setLoadingPlanes] = useState(false);
  const [planModalVisible, setPlanModalVisible] = useState(false);
  const [planEditar, setPlanEditar] = useState<Plan | null>(null);
  const [planModalError, setPlanModalError] = useState<string>('');
  const [showSwipeHint, setShowSwipeHint] = useState(false);
  const [swipeHintTrigger, setSwipeHintTrigger] = useState(0);
  const [highlightNewPlan, setHighlightNewPlan] = useState(false);
  const [showTapHint, setShowTapHint] = useState(false);
  const [showIntroModal, setShowIntroModal] = useState(false);

  // Hook del tutorial
  const { shouldAskForTutorial, tutorialActive, startTutorial, skipTutorial, checkTutorialStatus } = usePlansWalkthrough();

  useEffect(() => {
    if (route.params?.filtro) {
      setFiltroEstado(route.params.filtro);
    }
  }, [route.params?.filtro]);

  useEffect(() => {
    if (activeTab === 'recordatorios') {
      loadRecordatorios();
    } else if (activeTab === 'planes') {
      loadPlanes();
    }
  }, [activeTab, filtroEstado]);

  useEffect(() => {
    if (activeTab === 'recordatorios' && recordatorios.length > 0) {
      const pendientes = recordatorios.filter(r => 
        !r.esCompletado && !r.esVencido && new Date(r.fechaHora) > new Date()
      );
      if (pendientes.length > 0) {
        notificationService.reprogramarNotificaciones(pendientes);
      }
    }
  }, [recordatorios, activeTab]);

  const loadRecordatorios = async () => {
    if (!userInfo?.token) return;
    try {
      setLoading(true);
      let data: Recordatorio[] = [];
      switch (filtroEstado) {
        case 'pendientes':
          data = await reminderService.getPendientes(userInfo.token);
          break;
        case 'cercanos':
          data = await reminderService.getCercanos(userInfo.token);
          break;
        case 'vencidos':
          data = await reminderService.getVencidos(userInfo.token);
          break;
        case 'completados':
          data = await reminderService.getCompletados(userInfo.token);
          break;
      }
      setRecordatorios(data);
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

  const loadPlanes = async () => {
    if (!userInfo?.alias) return;
    try {
      setLoadingPlanes(true);
      const data = await planService.getPlanes(userInfo.alias);
      setPlanes(data);
      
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
      setLoadingPlanes(false);
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    if (activeTab === 'recordatorios') {
      await loadRecordatorios();
    } else {
      await loadPlanes();
    }
    setRefreshing(false);
    Toast.show({
      type: 'success',
      text1: 'Actualizado',
      text2: '¡Contenido actualizado!',
      position: 'top',
      visibilityTime: 1500,
    });
  };

  const handleCrearEditar = async (recordatorio: Recordatorio) => {
    if (!userInfo?.token) return;
    
    setRecordatorioModalError('');
    
    try {
      const requestData = {
        titulo: recordatorio.titulo,
        descripcion: recordatorio.descripcion || '',
        fechaHora: recordatorio.fechaHora,
        tipo: recordatorio.tipo || 'OTRO',
        repetir: recordatorio.repetir || 'NINGUNO',
        notas: recordatorio.notas || '',
      };

      if (recordatorio.idRecordatorio) {
        await reminderService.updateRecordatorio(
          userInfo.token,
          recordatorio.idRecordatorio,
          requestData as any
        );
        await notificationService.cancelarNotificacion(recordatorio.idRecordatorio);
        await notificationService.programarNotificacion(recordatorio);
        setModalVisible(false);
        setRecordatorioEditar(null);
        Toast.show({
          type: 'success',
          text1: '¡Actualizado!',
          text2: 'Recordatorio actualizado correctamente',
          position: 'top',
        });
      } else {
        const nuevoRecordatorio = await reminderService.createRecordatorio(
          userInfo.token,
          requestData as any
        );
        await notificationService.programarNotificacion(nuevoRecordatorio);
        setModalVisible(false);
        setRecordatorioEditar(null);
        Toast.show({
          type: 'success',
          text1: '¡Creado!',
          text2: 'Recordatorio creado correctamente',
          position: 'top',
        });
      }
      await loadRecordatorios();
    } catch (error: any) {
      setRecordatorioModalError(error.message || 'No se pudo guardar el recordatorio');
    }
  };

  const handleCrearEditarPlan = async (plan: any) => {
    if (!userInfo?.alias) return;
    
    setPlanModalError('');
    
    try {
      if (plan.idPlan) {
        const planRequest = {
          nombre: plan.nombre,
          descripcion: plan.descripcion || '',
          icono: plan.icono,
          idMascota: plan.mascota?.idMascota || plan.idMascota,
        };
        
        await planService.updatePlan(userInfo.alias, plan.idPlan, planRequest);
        setPlanModalVisible(false);
        setPlanEditar(null);
        Toast.show({ type: 'success', text1: '¡Actualizado!', text2: 'Plan actualizado', position: 'top' });
      } else {
        const planRequest = {
          nombre: plan.nombre,
          descripcion: plan.descripcion || '',
          icono: plan.icono,
          idMascota: plan.mascota?.idMascota || plan.idMascota,
        };
        
        await planService.createPlan(userInfo.alias, planRequest);
        setPlanModalVisible(false);
        setPlanEditar(null);
        
        if (tutorialActive) {
          skipTutorial();
        }
        
        setHighlightNewPlan(true);
        
        setTimeout(() => {
          setHighlightNewPlan(false);
          setShowTapHint(true);
          
          setTimeout(() => {
            setShowTapHint(false);
          }, 5000);
        }, 3000);
        
        setShowSwipeHint(true);
        setSwipeHintTrigger(prev => prev + 1);
        
        Toast.show({ type: 'success', text1: '¡Creado!', text2: 'Plan creado', position: 'top' });
      }
      await loadPlanes();
    } catch (error: any) {
      setPlanModalError(error.message || 'No se pudo guardar el plan');
    }
  };

  const handlePlanPress = (plan: Plan) => {
    navigation.navigate('PlanDetalle', { idPlan: plan.idPlan });
  };

  const handleEditarPlan = (plan: Plan) => {
    setPlanEditar(plan);
    setPlanModalVisible(true);
  };

  const handleEliminarPlan = async (idPlan: number) => {
    if (!userInfo?.alias) return;
    try {
      await planService.deletePlan(userInfo.alias, idPlan);
      Toast.show({ type: 'success', text1: 'Eliminado', text2: 'Plan eliminado', position: 'top' });
      loadPlanes();
    } catch (error: any) {
      Toast.show({ type: 'error', text1: 'Error', text2: error.message, position: 'top' });
    }
  };

  const handleCardPress = (recordatorio: Recordatorio) => {
    if (recordatorio.esCompletado) {
      setRecordatorioDetalle(recordatorio);
      setDetalleModalVisible(true);
    } else {
      setRecordatorioEditar(recordatorio);
      setModalVisible(true);
    }
  };

  // ========== NUEVO FLUJO: Soft Complete con Toast + Undo ==========
  const handleCompletar = (id: number) => {
    const recordatorio = recordatorios.find(r => r.idRecordatorio === id);
    if (!recordatorio) return;
    
    // 1. Actualización optimista: ocultar de la lista inmediatamente
    setRecordatorioCompletando(recordatorio);
    setRecordatorios(prev => prev.filter(r => r.idRecordatorio !== id));
    
    // 2. Mostrar toast de completado con opción de deshacer
    setCompleteToastVisible(true);
    
    // 3. Iniciar timer de 5 segundos para llamar a la API
    timerCompletarRef.current = setTimeout(() => {
      ejecutarCompletarRecordatorio(recordatorio);
    }, 5000);
  };

  const handleUndoCompletar = () => {
    // Cancelar el timer
    if (timerCompletarRef.current) {
      clearTimeout(timerCompletarRef.current);
      timerCompletarRef.current = null;
    }
    
    // Restaurar el recordatorio a la lista
    if (recordatorioCompletando) {
      setRecordatorios(prev => [...prev, recordatorioCompletando].sort((a, b) => 
        new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()
      ));
    }
    
    // Limpiar estados
    setCompleteToastVisible(false);
    setRecordatorioCompletando(null);
  };

  const handleDismissCompleteToast = () => {
    setCompleteToastVisible(false);
    // El timer ya ejecutará la acción
  };

  const ejecutarCompletarRecordatorio = async (recordatorio: Recordatorio) => {
    if (!userInfo?.token || !recordatorio.idRecordatorio) return;
    
    const idRecordatorio = recordatorio.idRecordatorio;
    
    try {
      const completado = await reminderService.completarRecordatorio(
        userInfo.token,
        idRecordatorio
      );
      notificationService.cancelarNotificacion(idRecordatorio);
      
      // Limpiar estados del toast de completar
      setCompleteToastVisible(false);
      setRecordatorioCompletando(null);
      
      // Verificar si tiene repetición pendiente
      if (completado.tieneRepeticionPendiente && completado.siguienteFecha && completado.idRecordatorio) {
        // Mostrar toast de repetición encadenado
        setRepeticionData({
          titulo: completado.titulo,
          repeticion: completado.repetir ? reminderService.getRepeticionLabel(completado.repetir) : '',
          fechaFormateada: reminderService.formatDateForDisplay(completado.siguienteFecha),
          idRecordatorio: completado.idRecordatorio,
        });
        setRepeticionToastVisible(true);
      } else {
        // Sin repetición: mostrar toast de éxito simple
        Toast.show({
          type: 'success',
          text1: '✅ Completado',
          text2: 'Recordatorio marcado como completado',
          position: 'top',
        });
        loadRecordatorios();
      }
    } catch (error: any) {
      // Error: restaurar el recordatorio a la lista
      setRecordatorios(prev => [...prev, recordatorio].sort((a, b) => 
        new Date(a.fechaHora).getTime() - new Date(b.fechaHora).getTime()
      ));
      setCompleteToastVisible(false);
      setRecordatorioCompletando(null);
      
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo completar el recordatorio',
        position: 'top',
      });
    }
  };

  const handleCrearRepeticion = async () => {
    if (!repeticionData || !userInfo?.token) return;
    
    setRepeticionToastVisible(false);
    try {
      const siguiente = await reminderService.crearSiguiente(userInfo.token, repeticionData.idRecordatorio);
      if (siguiente) {
        notificationService.programarNotificacion(siguiente);
      }
      Toast.show({
        type: 'success',
        text1: '✅ Siguiente recordatorio creado',
        text2: 'El siguiente recordatorio ha sido programado',
        position: 'top',
      });
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo crear el siguiente recordatorio',
        position: 'top',
      });
    } finally {
      setRepeticionData(null);
      loadRecordatorios();
    }
  };

  const handleDismissRepeticionToast = () => {
    setRepeticionToastVisible(false);
    setRepeticionData(null);
    loadRecordatorios();
  };
  // ========== FIN NUEVO FLUJO ==========

  // Funciones legacy para modales (mantener por compatibilidad temporal)
  const handleConfirmarCompletar = async () => {
    if (!userInfo?.token || !recordatorioACompletar?.idRecordatorio) return;
    setConfirmarCompletarVisible(false);
    try {
      const completado = await reminderService.completarRecordatorio(
        userInfo.token,
        recordatorioACompletar.idRecordatorio
      );
      notificationService.cancelarNotificacion(recordatorioACompletar.idRecordatorio);
      if (completado.tieneRepeticionPendiente && completado.siguienteFecha) {
        setRecordatorioCompletado(completado);
        setRepeticionModalVisible(true);
      } else {
        Toast.show({
          type: 'success',
          text1: '✅ Completado',
          text2: 'Recordatorio marcado como completado',
          position: 'top',
        });
        loadRecordatorios();
      }
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo completar el recordatorio',
        position: 'top',
      });
    } finally {
      setRecordatorioACompletar(null);
    }
  };

  const handleCancelarCompletar = () => {
    setConfirmarCompletarVisible(false);
    setRecordatorioACompletar(null);
  };

  const handleConfirmarSiguiente = async () => {
    if (!recordatorioCompletado?.idRecordatorio) return;
    setRepeticionModalVisible(false);
    await handleCrearSiguiente(recordatorioCompletado.idRecordatorio);
    setRecordatorioCompletado(null);
  };

  const handleCancelarSiguiente = () => {
    setRepeticionModalVisible(false);
    setRecordatorioCompletado(null);
    loadRecordatorios();
  };

  const handleCrearSiguiente = async (id: number) => {
    if (!userInfo?.token) return;
    try {
      const siguiente = await reminderService.crearSiguiente(userInfo.token, id);
      if (siguiente) {
        notificationService.programarNotificacion(siguiente);
      }
      Toast.show({
        type: 'success',
        text1: '✅ Siguiente recordatorio creado',
        text2: 'El siguiente recordatorio ha sido programado',
        position: 'top',
      });
      loadRecordatorios();
    } catch (error: any) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo crear el siguiente recordatorio',
        position: 'top',
      });
    }
  };

  const handleEliminar = (id: number) => {
    if (!userInfo?.token) return;
    const recordatorio = recordatorios.find(r => r.idRecordatorio === id);
    if (!recordatorio) return;
    setRecordatorioEliminando(recordatorio);
    setRecordatorios(prev => prev.filter(r => r.idRecordatorio !== id));
    setUndoToastVisible(true);
    timerEliminarRef.current = setTimeout(() => {
      confirmarEliminacion(id);
    }, 5000);
  };

  const confirmarEliminacion = async (id: number) => {
    if (!userInfo?.token) return;
    try {
      await reminderService.deleteRecordatorio(userInfo.token, id);
      notificationService.cancelarNotificacion(id);
      setUndoToastVisible(false);
      setRecordatorioEliminando(null);
      Toast.show({
        type: 'success',
        text1: 'Eliminado',
        text2: 'Recordatorio eliminado correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error: any) {
      handleUndoEliminar();
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: error.message || 'No se pudo eliminar el recordatorio',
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

  useEffect(() => {
    return () => {
      if (timerEliminarRef.current) {
        clearTimeout(timerEliminarRef.current);
      }
    };
  }, []);

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  const handleSwipeRight = () => {
    navigation.navigate('Mapa');
  };

  useEffect(() => {
    if (activeTab === 'planes' && planes.length === 0) {
      checkTutorialStatus();
    }
  }, [activeTab, planes.length]);

  const handleStartTutorial = () => {
    setShowIntroModal(true);
  };

  const handleContinueFromIntro = () => {
    setShowIntroModal(false);
    setTimeout(() => {
      startTutorial();
    }, 300);
  };

  return (
    <SwipeableScreen onSwipeRight={handleSwipeRight}>
      <BackgroundPattern>
        <View style={styles.container}>
          {/* ✅ HEADER MODIFICADO CON UserAvatar */}
          <View style={[
            styles.header,
            {
              paddingTop: insets.top + 12,
              backgroundColor: colors.surface,
              borderBottomColor: colors.border,
            },
          ]}>
            <View style={styles.headerLeft}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                <AlarmIcon color={colors.primary} size={28} />
                <Text style={[
                  styles.headerTitle,
                  { fontSize: fonts.heading, color: colors.primary },
                ]}>
                  Recordatorios
                </Text>
              </View>
            </View>

            {/* ✅ Sección derecha del header: Botón tutorial (solo en Planes) + Avatar */}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {/* Botón de Tutorial - Solo visible en tab Planes */}
              {activeTab === 'planes' && (
                <TouchableOpacity
                  onPress={() => setShowIntroModal(true)}
                  style={{
                    padding: 8,
                    borderRadius: 20,
                    backgroundColor: colors.background,
                  }}
                  accessibilityLabel="Ver tutorial de planes"
                  accessibilityHint="Muestra un tutorial sobre cómo usar los planes"
                >
                  <HelpIcon color={colors.textSecondary} size={22} />
                </TouchableOpacity>
              )}
              
              {/* Avatar de usuario */}
              <UserAvatar
                photoUrl={userInfo?.fotoPerfil}
                alias={userInfo?.alias}
                size={40}
                onPress={handleProfilePress}
                showBorder={true}
              />
            </View>
          </View>

          <View
            style={[
              styles.tabsContainer,
              { backgroundColor: colors.surface, borderBottomColor: colors.border },
            ]}
          >
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === 'recordatorios' && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 3,
                },
              ]}
              onPress={() => setActiveTab('recordatorios')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <CheckListIcon  
                  color={activeTab === 'recordatorios' ? colors.primary : colors.textSecondary} 
                  size={18} 
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      fontSize: fonts.body,
                      color: activeTab === 'recordatorios' ? colors.primary : colors.textSecondary,
                    },
                  ]}
                >
                  Generales
                </Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === 'planes' && {
                  borderBottomColor: colors.primary,
                  borderBottomWidth: 3,
                },
              ]}
              onPress={() => setActiveTab('planes')}
            >
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
                <CalendarPlanIcon 
                  color={activeTab === 'planes' ? colors.primary : colors.textSecondary} 
                  size={18} 
                />
                <Text
                  style={[
                    styles.tabText,
                    {
                      fontSize: fonts.body,
                      color: activeTab === 'planes' ? colors.primary : colors.textSecondary,
                    },
                  ]}
                >
                  Planes
                </Text>
              </View>
            </TouchableOpacity>
          </View>

          {activeTab === 'recordatorios' ? (
            <View style={styles.flex}>
              <RecordatorioFilters
                filtroActivo={filtroEstado}
                onFiltroChange={setFiltroEstado}
                colors={colors}
                refreshing={refreshing}
              />
              <RecordatoriosList
                recordatorios={recordatorios}
                loading={loading}
                refreshing={refreshing}
                onRefresh={handleRefresh}
                onCompletar={handleCompletar}
                onEliminar={handleEliminar}
                onCardPress={handleCardPress}
                colors={colors}
                fonts={fonts}
              />
              <TouchableOpacity
                style={[styles.fab, { backgroundColor: colors.primary }]}
                onPress={() => {
                  setRecordatorioEditar(null);
                  setModalVisible(true);
                }}
              >
                <Text style={styles.fabIcon}>+</Text>
              </TouchableOpacity>
              <UndoToast
                visible={undoToastVisible}
                message={`"${recordatorioEliminando?.titulo || 'Recordatorio'}" eliminado`}
                onUndo={handleUndoEliminar}
                onDismiss={() => setUndoToastVisible(false)}
                type="delete"
                colors={colors}
                fonts={fonts}
              />
              {/* Toast de Completar con Undo */}
              <UndoToast
                visible={completeToastVisible}
                message={`"${recordatorioCompletando?.titulo || 'Recordatorio'}" completado`}
                onUndo={handleUndoCompletar}
                onDismiss={handleDismissCompleteToast}
                type="complete"
                colors={colors}
                fonts={fonts}
              />
              {/* Toast de Repetición */}
              <RepeticionToast
                visible={repeticionToastVisible}
                titulo={repeticionData?.titulo || ''}
                repeticion={repeticionData?.repeticion || ''}
                fechaFormateada={repeticionData?.fechaFormateada || ''}
                onCrear={handleCrearRepeticion}
                onDismiss={handleDismissRepeticionToast}
                colors={colors}
                fonts={fonts}
              />
            </View>
          ) : (
            <View style={styles.flex}>
              {tutorialActive && (
                <View 
                  pointerEvents="none"
                  style={[
                    StyleSheet.absoluteFill, 
                    { 
                      backgroundColor: 'rgba(0, 0, 0, 0.7)', 
                      zIndex: 0,
                    }
                  ]} 
                />
              )}

              <View style={{ flex: 1, zIndex: highlightNewPlan ? 10 : 1 }}>
                <FlatList
                  data={planes}
                  keyExtractor={(item) => item.idPlan.toString()}
                  renderItem={({ item, index }) => (
                    <PlanCard
                      plan={item}
                      index={index}
                      showSwipeHint={showSwipeHint}
                      swipeHintTrigger={swipeHintTrigger}
                      highlightNew={highlightNewPlan && index === 0}
                      onPress={() => {
                        setShowTapHint(false);
                        handlePlanPress(item);
                      }}
                      onEditar={() => handleEditarPlan(item)}
                      onEliminar={() => handleEliminarPlan(item.idPlan)}
                      colors={colors}
                      fonts={fonts}
                    />
                  )}
                  ListEmptyComponent={
                    !loadingPlanes ? (
                      <View style={styles.emptyContainer}>
                        <Text style={styles.emptyIcon}>🐾</Text>
                        <Text style={[styles.emptyText, { color: colors.text }]}>No hay planes</Text>
                        <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                          Crea tu primer plan para organizar cuidados
                        </Text>
                      </View>
                    ) : null
                  }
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
              </View>

              <TouchableOpacity
                style={[
                  styles.fab,
                  {
                    backgroundColor: colors.primary,
                    zIndex: tutorialActive ? 100 : 1,
                    elevation: tutorialActive ? 20 : 5,
                    shadowOpacity: tutorialActive ? 0.5 : 0.3,
                  },
                ]}
                onPress={() => {
                  setPlanEditar(null);
                  setPlanModalVisible(true);
                }}
              >
                <Text style={styles.fabIcon}>+</Text>
              </TouchableOpacity>

              {tutorialActive && !planModalVisible && planes.length === 0 && (
                <TapHintTooltip
                  visible={true}
                  colors={colors}
                  fonts={fonts}
                  message="¡Da click aquí!"
                  position="fab"
                />
              )}

              {showTapHint && planes.length > 0 && !highlightNewPlan && (
                <TapHintTooltip
                  visible={true}
                  colors={colors}
                  fonts={fonts}
                  message="¡Toca aquí para abrir el plan!"
                  position="plan"
                />
              )}
            </View>
          )}

          <RecordatorioFormModal
            visible={modalVisible}
            onClose={() => {
              setModalVisible(false);
              setRecordatorioEditar(null);
              setRecordatorioModalError('');
            }}
            onSubmit={handleCrearEditar}
            recordatorio={recordatorioEditar}
            errorMessage={recordatorioModalError}
            colors={colors}
            fonts={fonts}
          />
          <RecordatorioDetalleModal
            visible={detalleModalVisible}
            onClose={() => setDetalleModalVisible(false)}
            recordatorio={recordatorioDetalle}
            colors={colors}
            fonts={fonts}
          />
          <ConfirmarCompletarModal
            visible={confirmarCompletarVisible}
            titulo={recordatorioACompletar?.titulo || ''}
            onConfirmar={handleConfirmarCompletar}
            onCancelar={handleCancelarCompletar}
            colors={colors}
            fonts={fonts}
          />
          <RepeticionModal
            visible={repeticionModalVisible}
            titulo={recordatorioCompletado?.titulo || ''}
            repeticion={
              recordatorioCompletado?.repetir ? reminderService.getRepeticionLabel(recordatorioCompletado.repetir) : ''
            }
            fechaFormateada={
              recordatorioCompletado?.siguienteFecha ? reminderService.formatDateForDisplay(recordatorioCompletado.siguienteFecha) : ''
            }
            onConfirmar={handleConfirmarSiguiente}
            onCancelar={handleCancelarSiguiente}
            colors={colors}
            fonts={fonts}
          />
          <PlanFormModal
            visible={planModalVisible}
            onClose={() => {
              setPlanModalVisible(false);
              setPlanEditar(null);
              setPlanModalError('');
            }}
            onSubmit={handleCrearEditarPlan}
            plan={planEditar}
            errorMessage={planModalError}
            colors={colors}
            fonts={fonts}
          />
          <TutorialWelcomeModal
            visible={shouldAskForTutorial && activeTab === 'planes' && !showIntroModal}
            onStart={handleStartTutorial}
            onSkip={skipTutorial}
          />

          <PlanesIntroModal
            visible={showIntroModal}
            onContinue={handleContinueFromIntro}
            colors={colors}
            fonts={fonts}
          />
        </View>
      </BackgroundPattern>
    </SwipeableScreen>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  flex: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: { flex: 1 },
  headerTitle: { fontSize: 24, fontWeight: 'bold' },
  tabsContainer: { flexDirection: 'row', borderBottomWidth: 1 },
  tab: { flex: 1, paddingVertical: 16, alignItems: 'center' },
  tabText: { fontWeight: '600' },
  fab: {
    position: 'absolute', right: 20, bottom: 20,
    width: 60, height: 60, borderRadius: 30,
    justifyContent: 'center', alignItems: 'center', elevation: 5,
    shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6,
  },
  fabIcon: { fontSize: 32, color: '#FFF', fontWeight: 'bold' },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingTop: 80 },
  emptyIcon: { fontSize: 80, marginBottom: 16 },
  emptyText: { fontSize: 20, fontWeight: 'bold', marginBottom: 8 },
  emptySubtext: { fontSize: 16, textAlign: 'center', paddingHorizontal: 40 },
  listContent: { padding: 16, paddingBottom: 100 },
});
