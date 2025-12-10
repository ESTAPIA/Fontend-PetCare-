import React, { useEffect } from 'react';
import Toast, { BaseToast, ErrorToast } from 'react-native-toast-message';
import { useTheme } from '../../contexts/ThemeContext';

export const ThemedToastWrapper: React.FC = () => {
  const { colors } = useTheme();

  const toastConfig = {
    success: (props: any) => (
      <BaseToast
        {...props}
        style={{
          borderLeftColor: colors.success,
          backgroundColor: colors.surface,
          minHeight: 60,
          height: 'auto',
          paddingVertical: 10,
        }}
        contentContainerStyle={{ 
          paddingHorizontal: 15,
          paddingVertical: 8,
        }}
        text1Style={{
          fontSize: 15,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: 13,
          color: colors.textSecondary,
          numberOfLines: 3,
        }}
        text2NumberOfLines={3}
      />
    ),
    error: (props: any) => (
      <ErrorToast
        {...props}
        style={{
          borderLeftColor: colors.error,
          backgroundColor: colors.surface,
          minHeight: 60,
          height: 'auto',
          paddingVertical: 10,
        }}
        contentContainerStyle={{ 
          paddingHorizontal: 15,
          paddingVertical: 8,
        }}
        text1Style={{
          fontSize: 15,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: 13,
          color: colors.textSecondary,
        }}
        text2NumberOfLines={3}
      />
    ),
    info: (props: any) => (
      <BaseToast
        {...props}
        style={{
          borderLeftColor: colors.info,
          backgroundColor: colors.surface,
          minHeight: 60,
          height: 'auto',
          paddingVertical: 10,
        }}
        contentContainerStyle={{ 
          paddingHorizontal: 15,
          paddingVertical: 8,
        }}
        text1Style={{
          fontSize: 15,
          fontWeight: '600',
          color: colors.text,
        }}
        text2Style={{
          fontSize: 13,
          color: colors.textSecondary,
        }}
        text2NumberOfLines={3}
      />
    ),
  };

  return <Toast config={toastConfig} />;
};
