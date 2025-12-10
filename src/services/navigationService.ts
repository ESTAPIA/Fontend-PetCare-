// src/services/navigationService.ts
import { createNavigationContainerRef, NavigationAction } from '@react-navigation/native';

// ✅ Definir el tipo de las rutas de navegación
type RootStackParamList = {
  Recordatorios: { filtro?: 'pendientes' | 'cercanos' | 'vencidos' | 'completados' };
  PlanDetalle: { idPlan: number };
  [key: string]: any; // Para otras rutas
};

export const navigationRef = createNavigationContainerRef<RootStackParamList>();

class NavigationService {
  /**
   * Navegar a la pantalla de Recordatorios con un filtro específico
   */
  navigateToRecordatorios(filtro: 'pendientes' | 'cercanos' | 'vencidos' | 'completados') {
    if (navigationRef.isReady()) {
      navigationRef.navigate('Main', {
        screen: 'Recordatorios',
        params: { filtro }
      });
      console.log(`✅ Navegando a Recordatorios con filtro: ${filtro}`);
    }
  }


  /**
   * Navegar al detalle de un plan
   */
  navigateToPlanDetalle(idPlan: number) {
    if (navigationRef.isReady()) {
      navigationRef.navigate('PlanDetalle', { idPlan });
      console.log(`✅ Navegando a PlanDetalle con ID: ${idPlan}`);
    }
  }

  /**
   * Navegar a cualquier pantalla
   */
  navigate(routeName: string, params?: any) {
    if (navigationRef.isReady()) {
      // @ts-ignore - Para rutas dinámicas
      navigationRef.navigate(routeName, params);
    }
  }

  /**
   * Ir atrás
   */
  goBack() {
    if (navigationRef.isReady() && navigationRef.canGoBack()) {
      navigationRef.goBack();
    }
  }

  /**
   * Resetear navegación
   */
  reset(routes: any) {
    if (navigationRef.isReady()) {
      navigationRef.reset(routes);
    }
  }
}

export default new NavigationService();
