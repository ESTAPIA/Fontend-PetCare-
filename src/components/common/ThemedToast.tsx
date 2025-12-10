import React from 'react';
import { BaseToast, ErrorToast, InfoToast } from 'react-native-toast-message';
import { useTheme } from '../../contexts/ThemeContext';

export const useToastConfig = () => {
  const { colors, fonts } = useTheme();

  return {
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
    info: (props: any) => (
      <InfoToast
        {...props}
        style={{
          borderLeftColor: colors.info,
          backgroundColor: colors.surface,
        }}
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
};
