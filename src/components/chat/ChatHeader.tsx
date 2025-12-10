// src/components/chat/ChatHeader.tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { PlusIcon, ListIcon, ChatIcon } from '../common/TabIcons';
import { ConfirmModal } from '../common/ConfirmModal';
import { UserAvatar } from '../common/UserAvatar';
import { useAuth } from '../../navigation/AppNavigator';

interface ChatHeaderProps {
  onNewChat: () => void;
  onShowHistory: () => void;
  onProfilePress: () => void;
  isGuest: boolean;
  hasHistory: boolean;
  paddingTop: number;
  colors: any;
  fonts: any;
}

export const ChatHeader: React.FC<ChatHeaderProps> = ({
  onNewChat,
  onShowHistory,
  onProfilePress,
  isGuest,
  hasHistory,
  paddingTop,
  colors,
  fonts,
}) => {
  const { userInfo } = useAuth();
  const [showNewChatModal, setShowNewChatModal] = useState(false);

  const handleNewChatPress = () => {
    setShowNewChatModal(true);
  };

  const handleConfirmNewChat = () => {
    setShowNewChatModal(false);
    onNewChat();
  };

  return (
    <>
      <View style={[
        styles.header,
        {
          backgroundColor: colors.surface,
          borderBottomColor: colors.border,
          paddingTop,
        }
      ]}>
        {/* Título */}
        <View style={styles.headerLeft}>
          <View style={styles.titleContainer}>
            <ChatIcon color={colors.primary} size={24} />
            <Text style={[
              styles.headerTitle,
              { fontSize: fonts.heading, color: colors.primary }
            ]}>
              Dr. Pet
            </Text>
          </View>
          {isGuest && (
            <Text style={[
              styles.subtitle,
              { fontSize: fonts.caption, color: colors.textSecondary }
            ]}>
              Modo invitado (3 chats máx.)
            </Text>
          )}
        </View>

        {/* Botones de Acción */}
        <View style={styles.headerActions}>
          {/* Botón Nuevo Chat */}
          <TouchableOpacity
            onPress={handleNewChatPress}
            style={styles.iconButton}
            activeOpacity={0.6}
          >
            <View style={[
              styles.iconContainer,
              { backgroundColor: colors.primaryLight + '30' }
            ]}>
              <PlusIcon color={colors.primary} size={20} />
            </View>
          </TouchableOpacity>

          {/* Botón Historial - SIEMPRE VISIBLE */}
          <TouchableOpacity
            onPress={onShowHistory}
            style={styles.iconButton}
            activeOpacity={0.6}
          >
            <View style={[
              styles.iconContainer,
              { backgroundColor: colors.primaryLight + '30' }
            ]}>
              <ListIcon color={colors.primary} size={20} />
            </View>
          </TouchableOpacity>

          {/* Avatar de Perfil (solo usuarios autenticados) */}
          {!isGuest && (
            <UserAvatar
              photoUrl={userInfo?.fotoPerfil}
              alias={userInfo?.alias}
              size={40}
              onPress={onProfilePress}
              showBorder={true}
            />
          )}
        </View>
      </View>

      {/* Modal de Confirmación para Nuevo Chat */}
      <ConfirmModal
        visible={showNewChatModal}
        title="¿Iniciar nuevo chat?"
        message="Se cerrará la conversación actual"
        confirmText="Sí, nuevo chat"
        cancelText="Cancelar"
        onConfirm={handleConfirmNewChat}
        onCancel={() => setShowNewChatModal(false)}
        iconType="check"
        confirmColor={colors.primary}
      />
    </>
  );
};

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingBottom: 12,
    borderBottomWidth: 1,
  },
  headerLeft: {
    flex: 1,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 12,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    padding: 4,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
