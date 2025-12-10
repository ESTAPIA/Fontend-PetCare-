/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useState, useEffect } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider, initialWindowMetrics } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { AppNavigator } from './src/navigation/AppNavigator';
import notificationService from './src/services/notificationService';
import { PlansWalkthroughProvider } from './src/contexts/PlansWalkthroughContext';
import { SplashScreen } from './src/components/common/SplashScreen';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  useEffect(() => {
    const initNotifications = async () => {
      try {
        await notificationService.initialize();
        console.log('✅ Permisos de notificaciones otorgados');
      } catch (error) {
        console.error('❌ Error solicitando permisos:', error);
      }
    };

    initNotifications();
  }, []);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider initialMetrics={initialWindowMetrics}>
        <PlansWalkthroughProvider>
          <AppNavigator />
        </PlansWalkthroughProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
