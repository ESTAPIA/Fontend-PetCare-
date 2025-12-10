import React, { useState, useEffect, useRef } from 'react';
import { View, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { SwipeableScreen } from '../components/common/SwipeableScreen';
import { ChatHeader } from '../components/chat/ChatHeader';
import { MessageList } from '../components/chat/MessageList';
import { ChatInput } from '../components/chat/ChatInput';
import { HistoryModal } from '../components/chat/HistoryModal';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../navigation/AppNavigator';
import chatService from '../services/chatService';
import guestChatStorage, { GuestChat, GuestMessage } from '../services/guestChatStorage';
import Toast from 'react-native-toast-message';

interface Message {
  id: string;
  tipo: 'PREGUNTA' | 'RESPUESTA';
  contenido: string;
}

export const ChatScreen = ({ navigation }: any) => {
  const { colors, fonts } = useTheme();
  const { userInfo } = useAuth();
  const insets = useSafeAreaInsets();
  const isGuest = !userInfo;

  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);  // Estado de generación
  const [currentChatId, setCurrentChatId] = useState<string | number | null>(null);
  const [guestChats, setGuestChats] = useState<GuestChat[]>([]);
  const [userConversations, setUserConversations] = useState<any[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [chatToDelete, setChatToDelete] = useState<string | number | null>(null);
  const [showLimitWarning, setShowLimitWarning] = useState(false);
  const [pendingMessage, setPendingMessage] = useState<string | null>(null);
  
  // Ref para controlar cancelación
  const isCancelledRef = useRef(false);
  const currentRequestIdRef = useRef<string | null>(null);

  useEffect(() => {
    loadHistory();
  }, [isGuest]);

  const loadHistory = async () => {
    if (isGuest) {
      const chats = await guestChatStorage.getGuestChats();
      setGuestChats(chats);
    } else if (userInfo?.token) {
      try {
        const conversations = await chatService.obtenerConversaciones(userInfo.token);
        setUserConversations(conversations);
      } catch (error) {
        console.error('Error cargando conversaciones:', error);
      }
    }
  };

  const handleSendMessage = async (content: string) => {
    if (isGuest && !currentChatId && messages.length === 0) {
      const hasReachedLimit = await guestChatStorage.hasReachedLimit();
      if (hasReachedLimit) {
        setPendingMessage(content);
        setShowLimitWarning(true);
        return;
      }
    }
    await sendMessageToAI(content);
  };

  const sendMessageToAI = async (content: string) => {
    const userMessage: Message = {
      id: Date.now().toString(),
      tipo: 'PREGUNTA',
      contenido: content,
    };

    // Generar ID único para esta petición
    const requestId = Date.now().toString();
    currentRequestIdRef.current = requestId;
    isCancelledRef.current = false;

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);
    setIsGenerating(true);

    try {
      if (isGuest) {
        const response = await chatService.consultaPublica(content);
        
        // Verificar si fue cancelada
        if (isCancelledRef.current || currentRequestIdRef.current !== requestId) {
          return; // Ignorar respuesta si fue cancelada
        }
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          tipo: 'RESPUESTA',
          contenido: response.respuesta,
        };
        setMessages((prev) => [...prev, aiMessage]);
        await saveGuestChat([userMessage, aiMessage]);
      } else {
        const response = await chatService.consultaPrivada(userInfo!.token, {
          pregunta: content,
          idConversacion: currentChatId as number | undefined,
        });
        
        // Verificar si fue cancelada
        if (isCancelledRef.current || currentRequestIdRef.current !== requestId) {
          return; // Ignorar respuesta si fue cancelada
        }
        
        const aiMessage: Message = {
          id: (Date.now() + 1).toString(),
          tipo: 'RESPUESTA',
          contenido: response.respuesta,
        };
        setMessages((prev) => [...prev, aiMessage]);
        setCurrentChatId(response.idConversacion ?? null);
        await loadHistory();
      }
    } catch (error: any) {
      // Solo mostrar error si no fue cancelada
      if (!isCancelledRef.current) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: error.message || 'No se pudo enviar el mensaje',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    } finally {
      setLoading(false);
      setIsGenerating(false);
    }
  };

  // Handler para detener la generación
  const handleStopGeneration = () => {
    isCancelledRef.current = true;
    currentRequestIdRef.current = null;
    setLoading(false);
    setIsGenerating(false);
    
    // Agregar mensaje indicando que se detuvo
    const stoppedMessage: Message = {
      id: Date.now().toString(),
      tipo: 'RESPUESTA',
      contenido: '⏹️ Generación detenida por el usuario.',
    };
    setMessages((prev) => [...prev, stoppedMessage]);
  };

  const saveGuestChat = async (newMessages: Message[]) => {
    const chatId = (typeof currentChatId === 'string' ? currentChatId : null) || Date.now().toString();
    const guestMessages: GuestMessage[] = newMessages.map(m => ({
      tipo: m.tipo,
      contenido: m.contenido,
      timestamp: parseInt(m.id),
    }));
    const existingChat = await guestChatStorage.getGuestChat(chatId);
    const chat: GuestChat = {
      id: chatId,
      titulo: existingChat?.titulo || newMessages[0].contenido.substring(0, 50),
      mensajes: existingChat ? [...existingChat.mensajes, ...guestMessages] : guestMessages,
      fechaCreacion: existingChat?.fechaCreacion || Date.now(),
    };
    await guestChatStorage.saveGuestChat(chat);
    await loadHistory();
    setCurrentChatId(chatId);
  };

  const handleConfirmLimitWarning = async () => {
    setShowLimitWarning(false);
    if (pendingMessage) {
      await sendMessageToAI(pendingMessage);
      setPendingMessage(null);
    }
  };

  const handleCancelLimitWarning = () => {
    setShowLimitWarning(false);
    setPendingMessage(null);
    Toast.show({
      type: 'info',
      text1: 'Regístrate para chats ilimitados',
      text2: 'Crea una cuenta para guardar todos tus chats',
      position: 'top',
      visibilityTime: 4000,
    });
  };

  const handleNewChat = () => {
    setMessages([]);
    setCurrentChatId(null);
  };

  const handleSelectChat = async (chat: any) => {
    if (isGuest) {
      const guestChat = chat as GuestChat;
      const loadedMessages: Message[] = guestChat.mensajes.map((m, idx) => ({
        id: `${guestChat.id}-${idx}`,
        tipo: m.tipo,
        contenido: m.contenido,
      }));
      setMessages(loadedMessages);
      setCurrentChatId(guestChat.id);
    } else {
      try {
        const conversation = await chatService.obtenerConversacion(userInfo!.token, chat.idConversacion);
        const loadedMessages: Message[] = conversation.mensajes.map(m => ({
          id: m.idMensaje?.toString() || Date.now().toString(),
          tipo: m.tipo as 'PREGUNTA' | 'RESPUESTA',
          contenido: m.contenido,
        }));
        setMessages(loadedMessages);
        setCurrentChatId(conversation.idConversacion);
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Error',
          text2: 'No se pudo cargar la conversación',
          position: 'top',
          visibilityTime: 3000,
        });
      }
    }
  };

  const confirmDeleteChat = (id: string | number) => {
    setChatToDelete(id);
    setShowDeleteModal(true);
  };

  const handleDeleteChat = async () => {
    if (!chatToDelete) return;
    setShowDeleteModal(false);

    try {
      if (isGuest) {
        await guestChatStorage.deleteGuestChat(chatToDelete as string);
        if (currentChatId === chatToDelete) {
          handleNewChat();
        }
      } else {
        await chatService.eliminarConversacion(userInfo!.token, chatToDelete as number);
        if (currentChatId === chatToDelete) {
          handleNewChat();
        }
      }
      
      await loadHistory();
      
      Toast.show({
        type: 'success',
        text1: 'Chat eliminado',
        position: 'bottom',
        visibilityTime: 2000,
      });
      
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo eliminar el chat',
        position: 'bottom',
        visibilityTime: 3000,
      });
    } finally {
      setChatToDelete(null);
    }
  };

  const handleProfilePress = () => {
    navigation.navigate('Profile');
  };

  const handleSwipeLeft = () => {
    navigation.navigate('Mapa');
  };

  const handleSwipeRight = () => {
    navigation.navigate('Inicio');
  };

  const allChats = isGuest ? guestChats : userConversations;
  const hasHistory = allChats.length > 0;

  return (
    <SwipeableScreen 
      onSwipeLeft={handleSwipeLeft} 
      onSwipeRight={handleSwipeRight}
    >
      <BackgroundPattern>
        <KeyboardAvoidingView
          style={styles.container}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
        >
          <ChatHeader
            onNewChat={handleNewChat}
            onShowHistory={() => setShowHistory(true)}
            onProfilePress={handleProfilePress}
            isGuest={isGuest}
            hasHistory={hasHistory}
            paddingTop={insets.top + 12}
            colors={colors}
            fonts={fonts}
          />

          <View style={{ flex: 1 }}>
            <MessageList 
              messages={messages} 
              colors={colors} 
              fonts={fonts}
              loading={loading} // ✅ NUEVO: Pasar loading
            />
          </View>

          <ChatInput 
            onSend={handleSendMessage} 
            onStop={handleStopGeneration}
            loading={loading} 
            isGenerating={isGenerating}
            colors={colors} 
            fonts={fonts} 
          />
          
          <HistoryModal
            visible={showHistory}
            onClose={() => setShowHistory(false)}
            onSelectChat={handleSelectChat}
            onDeleteChat={confirmDeleteChat}
            onRefresh={loadHistory}
            chats={allChats}
            isGuest={isGuest}
            colors={colors}
            fonts={fonts}
          />

          <ConfirmModal
            visible={showLimitWarning}
            title="Límite alcanzado"
            message="Tienes 3 chats guardados. Si continúas, se eliminará el más antiguo. Regístrate para chats ilimitados."
            confirmText="Continuar"
            cancelText="Cancelar"
            onConfirm={handleConfirmLimitWarning}
            onCancel={handleCancelLimitWarning}
            iconType="warning"
            confirmColor={colors.warning}
          />

          <ConfirmModal
            visible={showDeleteModal}
            title="¿Eliminar chat?"
            message="Esta acción no se puede deshacer"
            confirmText="Eliminar"
            cancelText="Cancelar"
            onConfirm={handleDeleteChat}
            onCancel={() => {
              setShowDeleteModal(false);
              setChatToDelete(null);
            }}
            iconType="trash"
            confirmColor={colors.error}
          />
        </KeyboardAvoidingView>
      </BackgroundPattern>
    </SwipeableScreen>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});