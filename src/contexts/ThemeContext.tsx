import React, { createContext, useContext, useState, useEffect } from 'react';
import { useColorScheme, AppState, AppStateStatus } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { lightColors, darkColors } from '../constants/colors';
import { getFontSizes, FontSize } from '../constants/typography';

type ThemeMode = 'light' | 'dark' | 'auto'; // ✅ NUEVO: modo 'auto'

interface ThemeContextType {
  theme: ThemeMode;
  activeTheme: 'light' | 'dark'; // ✅ NUEVO: tema activo real
  fontSize: FontSize;
  colors: typeof lightColors;
  fonts: ReturnType<typeof getFontSizes>;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void; // ✅ NUEVO
  setFontSize: (size: FontSize) => void;
}

const ThemeContext = createContext<ThemeContextType>({
  theme: 'auto',
  activeTheme: 'light',
  fontSize: 'medium',
  colors: lightColors,
  fonts: getFontSizes('medium'),
  toggleTheme: () => {},
  setThemeMode: () => {},
  setFontSize: () => {},
});

export const useTheme = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const systemColorScheme = useColorScheme(); // ✅ Hook nativo que detecta cambios del sistema
  const [theme, setTheme] = useState<ThemeMode>('auto'); // ✅ Preferencia del usuario
  const [fontSize, setFontSizeState] = useState<FontSize>('medium');

  // ✅ NUEVO: Detectar cambios del sistema en tiempo real
  useEffect(() => {
    loadSettings();
  }, []);

  // ✅ NUEVO: Re-calcular tema activo cuando cambia el sistema o preferencia
  useEffect(() => {
    if (theme === 'auto') {
      // En modo auto, guardar que seguimos al sistema (no guardamos 'light' o 'dark' fijo)
      AsyncStorage.setItem('@theme', 'auto');
    }
  }, [theme, systemColorScheme]);

  // ✅ NUEVO: Detectar cuando la app vuelve al foreground (por si el usuario cambió en Settings)
  useEffect(() => {
    const subscription = AppState.addEventListener('change', handleAppStateChange);
    return () => subscription.remove();
  }, [theme]);

  const handleAppStateChange = (nextAppState: AppStateStatus) => {
    if (nextAppState === 'active' && theme === 'auto') {
      // Re-aplicar tema del sistema al volver
      console.log('📱 App volvió al foreground, re-sincronizando con sistema...');
    }
  };

  const loadSettings = async () => {
    try {
      const savedTheme = await AsyncStorage.getItem('@theme');
      const savedFontSize = await AsyncStorage.getItem('@fontSize');
      
      if (savedTheme) {
        setTheme(savedTheme as ThemeMode);
      } else {
        // Por defecto, seguir al sistema
        setTheme('auto');
        await AsyncStorage.setItem('@theme', 'auto');
      }
      
      if (savedFontSize) setFontSizeState(savedFontSize as FontSize);
    } catch (error) {
      console.error('Error loading theme settings:', error);
    }
  };

  const toggleTheme = async () => {
    // ✅ MODIFICADO: Rotar entre 'light' -> 'dark' -> 'auto'
    let newTheme: ThemeMode;
    if (theme === 'light') newTheme = 'dark';
    else if (theme === 'dark') newTheme = 'auto';
    else newTheme = 'light'; // auto -> light
    
    setTheme(newTheme);
    await AsyncStorage.setItem('@theme', newTheme);
  };

  const setThemeMode = async (mode: ThemeMode) => {
    setTheme(mode);
    await AsyncStorage.setItem('@theme', mode);
  };

  const setFontSize = async (size: FontSize) => {
    setFontSizeState(size);
    await AsyncStorage.setItem('@fontSize', size);
  };

  // ✅ NUEVO: Calcular tema activo (resuelve 'auto' al tema del sistema)
  const activeTheme: 'light' | 'dark' = 
    theme === 'auto' 
      ? (systemColorScheme === 'dark' ? 'dark' : 'light')
      : theme;

  const currentColors = activeTheme === 'light' ? lightColors : darkColors;
  const currentFonts = getFontSizes(fontSize);

  return (
    <ThemeContext.Provider 
      value={{ 
        theme, 
        activeTheme, // ✅ NUEVO
        fontSize, 
        colors: currentColors,
        fonts: currentFonts,
        toggleTheme, 
        setThemeMode, // ✅ NUEVO
        setFontSize 
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
