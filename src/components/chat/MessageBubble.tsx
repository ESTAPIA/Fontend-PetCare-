// src/components/chat/MessageBubble.tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { MarkdownText } from './MarkdownText';

interface MessageBubbleProps {
  tipo: 'PREGUNTA' | 'RESPUESTA';
  contenido: string;
  colors: any;
  fonts: any;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  tipo,
  contenido,
  colors,
  fonts,
}) => {
  const isQuestion = tipo === 'PREGUNTA';

  // ✅ ELIMINAR COMPLETAMENTE las citaciones [1][2][3] etc.
  const cleanContent = contenido.replace(/\[\d+\]/g, '');

  return (
    <View style={[
      styles.container,
      isQuestion ? styles.questionContainer : styles.answerContainer
    ]}>
      <View style={[
        styles.bubble,
        {
          backgroundColor: isQuestion ? colors.primary : colors.surface,
          borderColor: colors.border,
        }
      ]}>
        {isQuestion ? (
          // Para preguntas del usuario, texto simple sin markdown
          <Text style={[
            styles.text,
            {
              color: '#FFFFFF', // Texto blanco en burbujas azules
              fontSize: fonts.body,
            }
          ]}>
            {contenido}
          </Text>
        ) : (
          // Para respuestas de la IA, renderizar con markdown
          <MarkdownText colors={colors} fonts={fonts}>
            {cleanContent}
          </MarkdownText>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
    paddingHorizontal: 16,
    marginVertical: 4,
  },
  questionContainer: {
    alignItems: 'flex-end',
  },
  answerContainer: {
    alignItems: 'flex-start',
  },
  bubble: {
    maxWidth: '85%',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  text: {
    lineHeight: 20,
  },
});
