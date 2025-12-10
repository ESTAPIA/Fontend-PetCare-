import React from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Switch } from 'react-native';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { useTheme } from '../contexts/ThemeContext';
import Toast from 'react-native-toast-message';
import { SettingsIcon, PaletteIcon, MoonIcon, TextSizeIcon } from '../components/common/TabIcons';

export const SettingsScreen = ({ navigation }: any) => {
  const { theme, activeTheme, colors, fonts, setThemeMode, setFontSize, fontSize } = useTheme();

  const handleFontSizeChange = (size: 'small' | 'medium' | 'large') => {
    setFontSize(size);
    Toast.show({
      type: 'success',
      text1: 'Tamaño de letra actualizado',
      text2: `Ahora usando tamaño ${size === 'small' ? 'pequeño' : size === 'medium' ? 'mediano' : 'grande'}`,
      position: 'top',
      visibilityTime: 2000,
    });
  };

  const handleThemeChange = (mode: 'light' | 'dark' | 'auto') => {
    setThemeMode(mode);
    
    let modoTexto = '';
    if (mode === 'light') modoTexto = 'Claro';
    else if (mode === 'dark') modoTexto = 'Oscuro';
    else modoTexto = 'Automático (sigue al sistema)';
    
    Toast.show({
      type: 'success',
      text1: 'Tema actualizado',
      text2: `Modo ${modoTexto} activado`,
      position: 'top',
      visibilityTime: 2000,
    });
  };

  const getFontSizeLabel = (size: string) => {
    switch (size) {
      case 'small': return 'Pequeño';
      case 'medium': return 'Mediano';
      case 'large': return 'Grande';
      default: return 'Mediano';
    }
  };

  return (
    <BackgroundPattern>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {/* Header con ícono */}
        <View style={styles.header}>
          <View style={[styles.iconContainer, { 
            backgroundColor: colors.primaryLight + '30' 
          }]}>
            <SettingsIcon color={colors.primary} size={40} />
          </View>
          <Text style={[styles.title, { 
            fontSize: fonts.title,
            color: colors.text 
          }]}>
            Configuración
          </Text>
          <Text style={[styles.subtitle, { 
            fontSize: fonts.body,
            color: colors.textSecondary 
          }]}>
            Personaliza tu experiencia
          </Text>
        </View>

        {/* Sección: Apariencia */}
        <View style={[styles.section, { 
          backgroundColor: colors.surface,
          shadowColor: colors.shadow 
        }]}>
          <View style={styles.sectionTitleContainer}>
            <PaletteIcon color={colors.primary} size={20} />
            <Text style={[styles.sectionTitle, { 
              fontSize: fonts.subheading,
              color: colors.text 
            }]}>
              Apariencia
            </Text>
          </View>
          
          {/* ✅ NUEVO: Selector de tema con 3 opciones */}
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIconContainer}>
                <MoonIcon color={colors.primary} size={24} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={[styles.settingLabel, { 
                  fontSize: fonts.body,
                  color: colors.text 
                }]}>
                  Tema
                </Text>
                <Text style={[styles.settingDescription, { 
                  fontSize: fonts.caption,
                  color: colors.textSecondary 
                }]}>
                  {theme === 'auto' 
                    ? `Automático (${activeTheme === 'dark' ? 'Oscuro' : 'Claro'} activo)` 
                    : theme === 'dark' ? 'Oscuro' : 'Claro'}
                </Text>
              </View>
            </View>
          </View>

          {/* ✅ NUEVO: Botones de selección */}
          <View style={styles.themeOptions}>
            <TouchableOpacity
              style={[
                styles.themeButton,
                { 
                  backgroundColor: colors.background,
                  borderColor: theme === 'light' ? colors.primary : colors.border 
                },
                theme === 'light' && { backgroundColor: colors.primaryLight + '30' }
              ]}
              onPress={() => handleThemeChange('light')}
            >
              <Text style={styles.themeIcon}>☀️</Text>
              <Text style={[
                styles.themeButtonText,
                { color: theme === 'light' ? colors.primary : colors.text }
              ]}>
                Claro
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeButton,
                { 
                  backgroundColor: colors.background,
                  borderColor: theme === 'dark' ? colors.primary : colors.border 
                },
                theme === 'dark' && { backgroundColor: colors.primaryLight + '30' }
              ]}
              onPress={() => handleThemeChange('dark')}
            >
              <Text style={styles.themeIcon}>🌙</Text>
              <Text style={[
                styles.themeButtonText,
                { color: theme === 'dark' ? colors.primary : colors.text }
              ]}>
                Oscuro
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.themeButton,
                { 
                  backgroundColor: colors.background,
                  borderColor: theme === 'auto' ? colors.primary : colors.border 
                },
                theme === 'auto' && { backgroundColor: colors.primaryLight + '30' }
              ]}
              onPress={() => handleThemeChange('auto')}
            >
              <Text style={styles.themeIcon}>🔄</Text>
              <Text style={[
                styles.themeButtonText,
                { color: theme === 'auto' ? colors.primary : colors.text }
              ]}>
                Auto
              </Text>
            </TouchableOpacity>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          {/* Tamaño de Letra */}
          <View style={styles.settingItem}>
            <View style={styles.settingLeft}>
              <View style={styles.settingIconContainer}>
                <TextSizeIcon color={colors.primary} size={24} />
              </View>
              <View style={styles.settingTextContainer}>
                <Text style={[styles.settingLabel, { 
                  fontSize: fonts.body,
                  color: colors.text 
                }]}>
                  Tamaño de Letra
                </Text>
                <Text style={[styles.settingDescription, { 
                  fontSize: fonts.caption,
                  color: colors.textSecondary 
                }]}>
                  Actual: {getFontSizeLabel(fontSize)}
                </Text>
              </View>
            </View>
          </View>

          {/* Opciones de tamaño */}
          <View style={styles.fontSizeOptions}>
            <TouchableOpacity
              style={[
                styles.fontSizeButton,
                { 
                  backgroundColor: colors.background,
                  borderColor: fontSize === 'small' ? colors.primary : colors.border 
                },
                fontSize === 'small' && { backgroundColor: colors.primaryLight + '30' }
              ]}
              onPress={() => handleFontSizeChange('small')}
            >
              <Text style={[
                styles.fontSizeButtonText,
                { color: fontSize === 'small' ? colors.primary : colors.text },
                { fontSize: 14 }
              ]}>
                Pequeño
              </Text>
              <Text style={[
                styles.fontSizePreview,
                { color: fontSize === 'small' ? colors.primary : colors.textSecondary }
              ]}>
                Aa
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.fontSizeButton,
                { 
                  backgroundColor: colors.background,
                  borderColor: fontSize === 'medium' ? colors.primary : colors.border 
                },
                fontSize === 'medium' && { backgroundColor: colors.primaryLight + '30' }
              ]}
              onPress={() => handleFontSizeChange('medium')}
            >
              <Text style={[
                styles.fontSizeButtonText,
                { color: fontSize === 'medium' ? colors.primary : colors.text },
                { fontSize: 16 }
              ]}>
                Mediano
              </Text>
              <Text style={[
                styles.fontSizePreview,
                { color: fontSize === 'medium' ? colors.primary : colors.textSecondary },
                { fontSize: 18 }
              ]}>
                Aa
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.fontSizeButton,
                { 
                  backgroundColor: colors.background,
                  borderColor: fontSize === 'large' ? colors.primary : colors.border 
                },
                fontSize === 'large' && { backgroundColor: colors.primaryLight + '30' }
              ]}
              onPress={() => handleFontSizeChange('large')}
            >
              <Text style={[
                styles.fontSizeButtonText,
                { color: fontSize === 'large' ? colors.primary : colors.text },
                { fontSize: 18 }
              ]}>
                Grande
              </Text>
              <Text style={[
                styles.fontSizePreview,
                { color: fontSize === 'large' ? colors.primary : colors.textSecondary },
                { fontSize: 22 }
              ]}>
                Aa
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Información de la app */}
        <View style={styles.footer}>
          <Text style={[styles.footerText, { 
            fontSize: fonts.caption,
            color: colors.textSecondary 
          }]}>
            PetCare v1.0.0
          </Text>
          <Text style={[styles.footerSubtext, { 
            fontSize: 12,
            color: colors.textSecondary 
          }]}>
            Diseñado pensando en la accesibilidad
          </Text>
        </View>
      </ScrollView>
    </BackgroundPattern>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    padding: 24,
  },
  header: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  iconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
  },
  section: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 20,
  },
  sectionTitle: {
    fontWeight: 'bold',
  },
  settingItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingVertical: 8,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    flex: 1,
    marginRight: 12,
  },
  settingIconContainer: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  settingTextContainer: {
    flex: 1,
    flexShrink: 1,
  },
  settingLabel: {
    fontWeight: '600',
    marginBottom: 4,
    flexWrap: 'wrap',
  },
  settingDescription: {
    lineHeight: 18,
    flexWrap: 'wrap',
  },
  switchContainer: {
    marginLeft: 8,
    alignSelf: 'center',
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  fontSizeOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  fontSizeButton: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  fontSizeButtonText: {
    fontWeight: '600',
    marginBottom: 8,
  },
  fontSizePreview: {
    fontWeight: 'bold',
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  footerText: {
    fontWeight: '600',
    marginBottom: 4,
  },
  footerSubtext: {
    textAlign: 'center',
  },
  themeOptions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    gap: 12,
  },
  themeButton: {
    flex: 1,
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    borderWidth: 2,
  },
  themeIcon: {
    fontSize: 24,
    marginBottom: 8,
  },
  themeButtonText: {
    fontWeight: '600',
    fontSize: 14,
  },
});
