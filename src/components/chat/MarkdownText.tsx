// src/components/chat/MarkdownText.tsx
import React from 'react';
import { StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';

interface MarkdownTextProps {
  children: string;
  colors: any;
  fonts: any;
}

export const MarkdownText: React.FC<MarkdownTextProps> = ({
  children,
  colors,
  fonts,
}) => {
  const markdownStyles = StyleSheet.create({
    body: {
      color: colors.text,
      fontSize: fonts.body,
      lineHeight: 22,
    },
    heading1: {
      color: colors.primary,
      fontSize: fonts.title,
      fontWeight: 'bold',
      marginTop: 16,
      marginBottom: 8,
    },
    heading2: {
      color: colors.primary,
      fontSize: fonts.heading,
      fontWeight: 'bold',
      marginTop: 12,
      marginBottom: 6,
    },
    heading3: {
      color: colors.primary,
      fontSize: fonts.body + 2,
      fontWeight: 'bold',
      marginTop: 10,
      marginBottom: 4,
    },
    paragraph: {
      color: colors.text,
      fontSize: fonts.body,
      marginTop: 0,
      marginBottom: 10,
      lineHeight: 22,
    },
    strong: {
      fontWeight: 'bold',
      color: colors.text,
    },
    em: {
      fontStyle: 'italic',
      color: colors.text,
    },
    bullet_list: {
      marginTop: 8,
      marginBottom: 8,
    },
    ordered_list: {
      marginTop: 8,
      marginBottom: 8,
    },
    list_item: {
      flexDirection: 'row',
      marginTop: 4,
      marginBottom: 4,
    },
    bullet_list_icon: {
      color: colors.primary,
      fontSize: fonts.body,
      marginRight: 8,
    },
    bullet_list_content: {
      flex: 1,
      color: colors.text,
      fontSize: fonts.body,
      lineHeight: 22,
    },
    ordered_list_icon: {
      color: colors.primary,
      fontSize: fonts.body,
      marginRight: 8,
    },
    ordered_list_content: {
      flex: 1,
      color: colors.text,
      fontSize: fonts.body,
      lineHeight: 22,
    },
    code_inline: {
      backgroundColor: colors.border,
      color: colors.primary,
      paddingHorizontal: 4,
      paddingVertical: 2,
      borderRadius: 4,
      fontFamily: 'monospace',
      fontSize: fonts.caption,
    },
    code_block: {
      backgroundColor: colors.border,
      color: colors.text,
      padding: 12,
      borderRadius: 8,
      marginTop: 8,
      marginBottom: 8,
      fontFamily: 'monospace',
      fontSize: fonts.caption,
    },
    fence: {
      backgroundColor: colors.border,
      color: colors.text,
      padding: 12,
      borderRadius: 8,
      marginTop: 8,
      marginBottom: 8,
      fontFamily: 'monospace',
      fontSize: fonts.caption,
    },
    link: {
      color: colors.primary,
      textDecorationLine: 'underline',
    },
    blockquote: {
      backgroundColor: colors.primaryLight + '20',
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
      paddingLeft: 12,
      paddingVertical: 8,
      marginTop: 8,
      marginBottom: 8,
    },
    hr: {
      backgroundColor: colors.border,
      height: 1,
      marginTop: 16,
      marginBottom: 16,
    },
  });

  return (
    <Markdown style={markdownStyles}>
      {children}
    </Markdown>
  );
};
