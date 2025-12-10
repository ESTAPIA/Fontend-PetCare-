// src/components/chat/HistoryModal.tsx
import React, { useState, useEffect, useRef } from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  RefreshControl,
  Dimensions,
} from 'react-native';
import { 
  GestureDetector, 
  Gesture,
  GestureHandlerRootView,
} from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
  useAnimatedScrollHandler,
  Easing,
} from 'react-native-reanimated';
import { TrashIcon, HistoryIcon, EmptyInboxIcon } from '../common/TabIcons';
import { GuestChat } from '../../services/guestChatStorage';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';

const { height: SCREEN_HEIGHT } = Dimensions.get('window');
const DISMISS_THRESHOLD = 150;

interface HistoryModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectChat: (chat: any) => void;
  onDeleteChat: (id: string | number) => void;
  onRefresh: () => Promise<void>;
  chats: (GuestChat | any)[];
  isGuest: boolean;
  colors: any;
  fonts: any;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  visible,
  onClose,
  onSelectChat,
  onDeleteChat,
  onRefresh,
  chats,
  isGuest,
  colors,
  fonts,
}) => {
  const [refreshing, setRefreshing] = useState(false);
  const translateY = useSharedValue(SCREEN_HEIGHT);
  const opacity = useSharedValue(0);
  const scrollOffset = useSharedValue(0);
  const contentHeight = useSharedValue(0);
  const scrollViewHeight = useSharedValue(0);

  useEffect(() => {
    if (visible) {
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
      setTimeout(() => {
        translateY.value = withSpring(0, {
          damping: 30,
          stiffness: 300,
          mass: 0.8,
        });
        opacity.value = withTiming(1, { duration: 250 });
      }, 50);
    } else {
      translateY.value = SCREEN_HEIGHT;
      opacity.value = 0;
      scrollOffset.value = 0;
      contentHeight.value = 0;
      scrollViewHeight.value = 0;
    }
  }, [visible]);

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefresh();
      Toast.show({
        type: 'success',
        text1: 'Actualizado',
        text2: 'Historial actualizado correctamente',
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo actualizar el historial',
      });
    } finally {
      setRefreshing(false);
    }
  };

  const handleClose = () => {
    translateY.value = withTiming(SCREEN_HEIGHT, {
      duration: 250,
      easing: Easing.in(Easing.ease),
    });
    opacity.value = withTiming(0, { duration: 250 });
    
    setTimeout(() => {
      onClose();
    }, 250);
  };

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollOffset.value = event.contentOffset.y;
      contentHeight.value = event.contentSize.height;
      scrollViewHeight.value = event.layoutMeasurement.height;
    },
  });

  const isAtBottom = () => {
    'worklet';
    const paddingBottom = 20;
    return (
      scrollViewHeight.value + scrollOffset.value >= 
      contentHeight.value - paddingBottom
    );
  };

  const panGesture = Gesture.Pan()
    .minDistance(0)
    .onUpdate((event) => {
      const canDrag = scrollOffset.value <= 0 || isAtBottom();
      
      if (canDrag && event.translationY > 0) {
        translateY.value = event.translationY;
      } else if (canDrag && event.translationY < 0) {
        translateY.value = event.translationY * 0.2;
      }
    })
    .onEnd(() => {
      if (translateY.value > DISMISS_THRESHOLD) {
        translateY.value = withTiming(SCREEN_HEIGHT, {
          duration: 300,
          easing: Easing.out(Easing.ease),
        }, (finished) => {
          if (finished) {
            runOnJS(handleClose)();
          }
        });
        opacity.value = withTiming(0, { duration: 300 });
      } else {
        translateY.value = withSpring(0, {
          damping: 25,
          stiffness: 400,
          mass: 0.5,
        });
      }
    });

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ translateY: translateY.value }],
    };
  });

  const backdropStyle = useAnimatedStyle(() => {
    return {
      opacity: opacity.value,
    };
  });

  const toastConfig = {
    success: (props: any) => (
      <BaseToast
        {...props}
        style={{
          borderLeftColor: colors.success,
          backgroundColor: colors.surface,
        }}
        contentContainerStyle={{ paddingHorizontal: 15 }}
        text1Style={{
          fontSize: fonts.body,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: fonts.caption,
          color: colors.textSecondary,
        }}
      />
    ),
    error: (props: any) => (
      <ErrorToast
        {...props}
        style={{
          borderLeftColor: colors.error,
          backgroundColor: colors.surface,
        }}
        contentContainerStyle={{ paddingHorizontal: 15 }}
        text1Style={{
          fontSize: fonts.body,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: fonts.caption,
          color: colors.textSecondary,
        }}
      />
    ),
  };

  const formatDate = (timestamp: number | string) => {
    const date = typeof timestamp === 'string' ? new Date(timestamp) : new Date(timestamp);
    const today = new Date();
    const isToday = date.toDateString() === today.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    }
    return date.toLocaleDateString('es-ES', { day: '2-digit', month: 'short' });
  };

  const renderChatItem = ({ item }: { item: any }) => {
    const isGuestChat = 'fechaCreacion' in item && typeof item.fechaCreacion === 'number';
    
    const chatId = isGuestChat 
      ? (item as GuestChat).id 
      : item.idConversacion;
    
    const titulo = item.titulo;
    
    const fecha = isGuestChat 
      ? item.fechaCreacion 
      : new Date(item.fechaCreacion).getTime();

    return (
      <TouchableOpacity
        style={[styles.chatItem, { backgroundColor: colors.surface, borderColor: colors.border }]}
        onPress={() => {
          onSelectChat(item);
          handleClose();
        }}
      >
        <View style={styles.chatContent}>
          <Text
            style={[styles.chatTitle, { color: colors.text, fontSize: fonts.body }]}
            numberOfLines={1}
          >
            {titulo}
          </Text>
          <Text style={[styles.chatDate, { color: colors.textSecondary, fontSize: fonts.caption }]}>
            {formatDate(fecha)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => onDeleteChat(chatId)}
        >
          <TrashIcon color={colors.error} size={20} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="none"
      transparent={true}
      onRequestClose={handleClose}
      statusBarTranslucent
    >
      <GestureHandlerRootView style={styles.flex}>
        <View style={styles.flex}>
          <Animated.View style={[styles.modalOverlay, backdropStyle]}>
            <TouchableOpacity 
              style={styles.flex} 
              activeOpacity={1} 
              onPress={handleClose}
            />
          </Animated.View>

          <Animated.View style={[styles.modalContent, { backgroundColor: colors.background }, animatedStyle]}>
            {/* ✅ Drag Indicator con texto */}
            <GestureDetector gesture={panGesture}>
              <Animated.View style={styles.dragIndicatorContainer}>
                <View style={[styles.dragIndicator, { backgroundColor: colors.border }]} />
                <Text style={[styles.dragHint, { color: colors.textSecondary }]}>
                  Desliza para cerrar
                </Text>
              </Animated.View>
            </GestureDetector>

            {/* Header */}
            <View style={[styles.header, { borderBottomColor: colors.border }]}>
            <View style={styles.headerContent}>
                <HistoryIcon color={colors.primary} size={24} />
                <Text style={[styles.title, { color: colors.text, fontSize: fonts.heading }]}>
                Historial
                </Text>
            </View>
            </View>

            {/* Lista de Chats */}
            {chats.length === 0 ? (
            <View style={styles.emptyContainer}>
                <View style={[styles.emptyIconContainer, { backgroundColor: colors.border + '40' }]}>
                <EmptyInboxIcon color={colors.textSecondary} size={48} />
                </View>
                <Text style={[styles.emptyText, { color: colors.textSecondary, fontSize: fonts.body }]}>
                No hay conversaciones guardadas
                </Text>
            </View>
            ) : (

              <Animated.FlatList
                data={chats}
                renderItem={renderChatItem}
                keyExtractor={(item) => {
                  const isGuest = 'fechaCreacion' in item && typeof item.fechaCreacion === 'number';
                  return isGuest ? item.id : item.idConversacion.toString();
                }}
                contentContainerStyle={styles.listContent}
                onScroll={scrollHandler}
                scrollEventThrottle={16}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={handleRefresh}
                    tintColor={colors.primary}
                    colors={[colors.primary]}
                    progressBackgroundColor={colors.surface}
                  />
                }
              />
            )}

            {/* Footer info para invitados */}
            {isGuest && chats.length > 0 && (
              <View style={[styles.footer, { backgroundColor: colors.primaryLight + '20' }]}>
                <Text style={[styles.footerText, { color: colors.text, fontSize: fonts.caption }]}>
                  💡 {chats.length}/3 chats guardados localmente
                </Text>
              </View>
            )}

            <Toast config={toastConfig} position="bottom" bottomOffset={20} />
          </Animated.View>
        </View>
      </GestureHandlerRootView>
    </Modal>
  );
};

const styles = StyleSheet.create({
    headerContent: { // ✅ NUEVO
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    },
  flex: { flex: 1 },
  modalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  modalContent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    height: SCREEN_HEIGHT * 0.75,
    maxHeight: 600,  
  },
  dragIndicatorContainer: {
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    minHeight: 50,
    justifyContent: 'center',
  },
  dragIndicator: {
    width: 40,
    height: 5,
    borderRadius: 3,
    marginBottom: 4,
  },
  dragHint: {
    fontSize: 11,
    opacity: 0.6,
  },
  header: {
    paddingHorizontal: 20,
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  title: {
    fontWeight: 'bold',
  },
  listContent: {
    padding: 16,
  },
    emptyIconContainer: { // ✅ NUEVO
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    marginBottom: 12,
    borderWidth: 1,
  },
  chatContent: {
    flex: 1,
  },
  chatTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  chatDate: {
    fontSize: 12,
  },
  deleteButton: {
    padding: 8,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingVertical: 60,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 16,
    textAlign: 'center',
  },
  footer: {
    padding: 12,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
  },
});
