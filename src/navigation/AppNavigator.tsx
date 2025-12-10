import React, { useState, createContext, useContext, useEffect, memo } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Text, View, StyleSheet, StatusBar } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context'; // ✅ NUEVO
import { LoginScreen } from '../screens/LoginScreen';
import { HomeScreen } from '../screens/HomeScreen';
import { RemindersScreen } from '../screens/RemindersScreen';
import { MapScreen } from '../screens/MapScreen';
import { ChatScreen } from '../screens/ChatScreen';
import { ProfileScreen } from '../screens/ProfileScreen';
import { AllPetsScreen } from '../screens/AllPetsScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
import { ThemeProvider, useTheme } from '../contexts/ThemeContext';
import storageService from '../services/storage.service';
import userService from '../services/userService';
import { ThemedToastWrapper } from '../components/common/ThemedToastWrapper';
import { HomeIcon, ChatIcon, MapIcon, AlarmIcon, LoginIcon } from '../components/common/TabIcons';
import notificationService from '../services/notificationService';
import reminderService from '../services/reminderService';
import planService from '../services/planService';
import { navigationRef } from '../services/navigationService';
import { PlanDetalleScreen } from '../screens/PlanDetalleScreen';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

interface AuthContextType {
  isAuthenticated: boolean;
  userInfo: UserInfo | null;
  login: (userInfo: UserInfo) => void;
  logout: () => void;
}

interface UserInfo {
  id: number;
  token: string;
  alias: string;
  email: string;
  fotoPerfil?: string | null;
}

const AuthContext = createContext<AuthContextType>({
  isAuthenticated: false,
  userInfo: null,
  login: () => {},
  logout: () => {},
});

export const useAuth = () => useContext(AuthContext);

const TabIcon = ({ 
  IconComponent, 
  focused, 
  color 
}: { 
  IconComponent: React.ComponentType<{ color: string; size?: number }>; 
  focused: boolean; 
  color: string;
}) => {
  const { colors } = useTheme();
  
  return (
    <View style={[
      styles.iconContainer,
      focused && { backgroundColor: colors.primary + '26' }
    ]}>
      <IconComponent color={color} size={focused ? 26 : 24} />
    </View>
  );
};

const MainTabs = memo(function MainTabs() {
  const { isAuthenticated } = useAuth();
  const { colors } = useTheme();
  const insets = useSafeAreaInsets(); // ✅ NUEVO

  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 65 + insets.bottom, // ✅ MODIFICADO
          paddingBottom: Math.max(10, insets.bottom), // ✅ MODIFICADO
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
        headerShown: false,
        tabBarHideOnKeyboard: false, 
      }}
    >
      <Tab.Screen 
        name="Inicio" 
        component={HomeScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon IconComponent={HomeIcon} focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Chat" 
        component={ChatScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon IconComponent={ChatIcon} focused={focused} color={color} />
          ),
        }}
      />
      <Tab.Screen 
        name="Mapa" 
        component={MapScreen}
        options={{
          tabBarIcon: ({ focused, color }) => (
            <TabIcon IconComponent={MapIcon} focused={focused} color={color} />
          ),
        }}
      />
      
      {isAuthenticated ? (
        <Tab.Screen 
          key="recordatorios-tab"
          name="Recordatorios" 
          component={RemindersScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabIcon IconComponent={AlarmIcon} focused={focused} color={color} />
            ),
          }}
        />
      ) : (
        <Tab.Screen 
          key="login-tab"
          name="Iniciar Sesión" 
          component={LoginScreen}
          options={{
            tabBarIcon: ({ focused, color }) => (
              <TabIcon IconComponent={LoginIcon} focused={focused} color={color} />
            ),
          }}
        />
      )}
    </Tab.Navigator>
  );
});

export function AppNavigator() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadingMessage, setLoadingMessage] = useState('Cargando...');

  useEffect(() => {
    loadPersistedUser();
    
    // ⏱️ Timeout para cold start - mostrar mensaje después de 8 segundos
    const coldStartTimeout = setTimeout(() => {
      setLoadingMessage('El servidor está iniciando...\nPor favor espera un momento ⏳');
    }, 8000);
    
    // Limpiar timeout cuando termine la carga
    return () => clearTimeout(coldStartTimeout);
  }, []);

  const sincronizarNotificaciones = async (token: string) => {
    try {
      console.log('🔄 Sincronizando notificaciones desde backend...');
      const recordatorios = await reminderService.getParaSincronizar(token);
      console.log(`📋 ${recordatorios.length} recordatorios cercanos encontrados`);
      
      const futuros = recordatorios.filter(r => {
        const fechaRecordatorio = new Date(r.fechaHora);
        const ahora = new Date();
        return fechaRecordatorio > ahora;
      });
      
      console.log(`⏰ ${futuros.length} recordatorios con fecha futura`);
      
      if (futuros.length > 0) {
        await notificationService.reprogramarNotificaciones(futuros);
        console.log(`✅ ${futuros.length} notificaciones sincronizadas correctamente`);
      } else {
        console.log('ℹ️ No hay recordatorios cercanos para programar');
      }
    } catch (error) {
      console.error('❌ Error sincronizando notificaciones:', error);
    }
  };

  const loadPersistedUser = async () => {
    try {
      const savedUserInfo = await storageService.getUserInfo();
      
      if (savedUserInfo?.token) {
        try {
          console.log('🔄 Validando sesión persistida...');
          
          const profile = await userService.getProfile(savedUserInfo.token);
          
          if (!profile.id || typeof profile.id !== 'number') {
            console.error('❌ ERROR: El perfil no contiene un ID válido');
            console.error('Perfil recibido:', profile);
            throw new Error('Perfil inválido: falta ID de usuario');
          }
          
          const updatedUserInfo = {
            id: profile.id,
            token: savedUserInfo.token,
            alias: profile.alias,
            email: profile.email,
            fotoPerfil: profile.fotoPerfil,
          };
          
          console.log('✅ Sesión validada correctamente:', {
            userId: updatedUserInfo.id,
            alias: updatedUserInfo.alias,
          });
          
          setUserInfo(updatedUserInfo);
          setIsAuthenticated(true);
          
          await storageService.saveUserInfo(updatedUserInfo);
          
          await sincronizarNotificaciones(savedUserInfo.token);
        } catch (error) {
          console.error('❌ Error validando sesión persistida:', error);
          console.log('🔒 Cerrando sesión inválida...');
          await storageService.clearUserInfo();
          setIsAuthenticated(false);
          setUserInfo(null);
        }
      }
    } catch (error) {
      console.error('Error loading persisted user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const authContext: AuthContextType = React.useMemo(() => ({
    isAuthenticated,
    userInfo,
    login: async (info: UserInfo) => {
      setIsAuthenticated(true);
      setUserInfo(info);
      await storageService.saveUserInfo(info);
      await sincronizarNotificaciones(info.token);
    },
    logout: async () => {
      await notificationService.cancelarTodasLasNotificaciones();
      setIsAuthenticated(false);
      setUserInfo(null);
      await storageService.clearUserInfo();
      console.log('✅ Sesión cerrada y notificaciones eliminadas');
    },
  }), [isAuthenticated, userInfo]);

  if (isLoading) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#ffffff', padding: 20 }}>
        <Text style={{ fontSize: 16, color: '#666', textAlign: 'center' }}>{loadingMessage}</Text>
      </View>
    );
  }

  return (
    <ThemeProvider>
      <AuthContext.Provider value={authContext}>
        <ThemedNavigationContainer />
        <ThemedToastWrapper />
      </AuthContext.Provider>
    </ThemeProvider>
  );
}

function ThemedNavigationContainer() {
  const { colors, activeTheme } = useTheme();

  return (
    <>
      <StatusBar 
        barStyle={activeTheme === 'dark' ? 'light-content' : 'dark-content'}
        backgroundColor={colors.surface}
      />
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Main" component={MainTabs} />
          
          <Stack.Screen 
            name="PlanDetalle" 
            component={PlanDetalleScreen}
            options={{
              presentation: 'card',
              headerShown: true,
              headerTitle: 'Detalle del Plan',
              headerStyle: {
                backgroundColor: colors.surface,
              },
              headerTintColor: colors.primary,
            }}
          />
          
          <Stack.Screen 
            name="Profile" 
            component={ProfileScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              headerTitle: 'Mi Perfil',
              headerStyle: {
                backgroundColor: colors.surface,
              },
              headerTintColor: colors.primary,
            }}
          />
          
          <Stack.Screen 
            name="AllPets" 
            component={AllPetsScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              headerTitle: 'Todas mis mascotas',
              headerStyle: {
                backgroundColor: colors.surface,
              },
              headerTintColor: colors.primary,
            }}
          />
          
          <Stack.Screen 
            name="Settings" 
            component={SettingsScreen}
            options={{
              presentation: 'modal',
              headerShown: true,
              headerTitle: 'Configuración',
              headerStyle: {
                backgroundColor: colors.surface,
              },
              headerTintColor: colors.primary,
            }}
          />
        </Stack.Navigator>
      </NavigationContainer>
    </>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    height: 36,
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
});
