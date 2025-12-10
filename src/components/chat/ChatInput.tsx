// src/components/chat/ChatInput.tsx
import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Animated } from 'react-native';

interface ChatInputProps {
  onSend: (message: string) => void;
  onStop?: () => void;  // Callback para detener generación
  loading: boolean;
  isGenerating?: boolean;  // Diferencia entre "enviando" y "generando respuesta"
  colors: any;
  fonts: any;
}

export const ChatInput: React.FC<ChatInputProps> = ({
  onSend,
  onStop,
  loading,
  isGenerating = false,
  colors,
  fonts,
}) => {
  const [message, setMessage] = useState('');

  const handleSend = () => {
    if (message.trim() && !loading) {
      onSend(message.trim());
      setMessage('');
    }
  };

  const handleStop = () => {
    if (onStop) {
      onStop();
    }
  };

  // Determinar estado del botón
  const canSend = message.trim() && !loading;
  const showStopButton = isGenerating;

  return (
    <View style={[
      styles.container,
      {
        backgroundColor: colors.surface,
        borderTopColor: colors.border
      }
    ]}>
      <TextInput
        style={[
          styles.input,
          {
            backgroundColor: colors.background,
            borderColor: colors.border,
            color: colors.text,
            fontSize: fonts.body,
          }
        ]}
        placeholder="Escribe tu pregunta..."
        placeholderTextColor={colors.textSecondary}
        value={message}
        onChangeText={setMessage}
        multiline
        maxLength={500}
        editable={true}  // Siempre editable para preparar siguiente mensaje
      />
      
      {showStopButton ? (
        // Botón de DETENER (cuadrado rojo)
        <TouchableOpacity
          style={[styles.stopButton]}
          onPress={handleStop}
          activeOpacity={0.7}
        >
          <View style={styles.stopIcon} />
        </TouchableOpacity>
      ) : (
        // Botón de ENVIAR (circular azul)
        <TouchableOpacity
          style={[
            styles.sendButton,
            {
              backgroundColor: canSend ? colors.primary : colors.border
            }
          ]}
          onPress={handleSend}
          disabled={!canSend}
          activeOpacity={0.7}
        >
          <Text style={styles.sendIcon}>➤</Text>
        </TouchableOpacity>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    maxHeight: 100,
  },
  sendButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendIcon: {
    fontSize: 20,
    color: '#FFF',
  },
  stopButton: {
    width: 44,
    height: 44,
    borderRadius: 12,  // Cuadrado con bordes redondeados
    backgroundColor: '#ef4444',  // Rojo
    justifyContent: 'center',
    alignItems: 'center',
  },
  stopIcon: {
    width: 16,
    height: 16,
    backgroundColor: '#FFF',
    borderRadius: 2,  // Cuadrado pequeño (icono stop ■)
  },
});
