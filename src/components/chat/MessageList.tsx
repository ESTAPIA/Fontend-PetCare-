// src/components/chat/MessageList.tsx
import React, { useRef, useEffect } from 'react';
import { FlatList, StyleSheet, View, Text } from 'react-native';
import { MessageBubble } from './MessageBubble';
import { ChatIcon,PetDoctorIcon  } from '../common/TabIcons'; // ✅ Importar
import { TypingIndicator } from './TypingIndicator'; // ✅ NUEVO

interface Message {
  id: string;
  tipo: 'PREGUNTA' | 'RESPUESTA';
  contenido: string;
}

interface MessageListProps {
  messages: Message[];
  colors: any;
  fonts: any;
  loading?: boolean; // ✅ NUEVO
}

export const MessageList: React.FC<MessageListProps> = ({
  messages,
  colors,
  fonts,
  loading = false, // ✅ NUEVO
}) => {
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 0 || loading) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages, loading]); // ✅ Agregado loading

  const renderItem = ({ item }: { item: Message }) => (
    <MessageBubble
      tipo={item.tipo}
      contenido={item.contenido}
      colors={colors}
      fonts={fonts}
    />
  );

  // ✅ NUEVO: Footer con indicador de escribiendo
  const ListFooterComponent = () => {
    if (!loading) return null;
    return <TypingIndicator colors={colors} />;
  };

  if (messages.length === 0 && !loading) {
    return (
      <View style={styles.emptyContainer}>
        <View style={[styles.iconContainer, { backgroundColor: colors.primary + '20' }]}>
          <PetDoctorIcon color={colors.primary} size={56} />
        </View>
        <Text style={[styles.emptyText, { color: colors.text, fontSize: fonts.body }]}>
          ¡Hola! Soy Dr. Pet
        </Text>
        <Text style={[styles.emptySubtext, { color: colors.textSecondary, fontSize: fonts.caption }]}>
          Pregúntame lo que necesites sobre el cuidado de tus mascotas
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      ref={flatListRef}
      data={messages}
      renderItem={renderItem}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.listContent}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={true}
      maxToRenderPerBatch={10}
      updateCellsBatchingPeriod={50}
      windowSize={10}
      ListFooterComponent={ListFooterComponent} // ✅ NUEVO
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    paddingVertical: 16,
    flexGrow: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  emptySubtext: {
    fontSize: 14,
    textAlign: 'center',
  },
});
