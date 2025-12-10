import { Platform, PermissionsAndroid } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import type { Coordenadas, EstadoPermiso } from '../models';

// Alias para compatibilidad
export type LocationPermissionStatus = EstadoPermiso;
export type Coordinates = Coordenadas;

export interface LocationError {
  code: number;
  message: string;
}

class LocationService {
  /**
   * Solicita permisos de ubicación al usuario
   * @returns Promise con el estado del permiso
   */
  async requestLocationPermissions(): Promise<LocationPermissionStatus> {
    if (Platform.OS === 'android') {
      try {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
          {
            title: 'Permiso de Ubicación',
            message: 'PetCare necesita acceso a tu ubicación para mostrar veterinarias cercanas',
            buttonPositive: 'Aceptar',
            buttonNegative: 'Cancelar',
          }
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          return 'granted';
        } else if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
          return 'denied';
        } else {
          return 'denied';
        }
      } catch (err) {
        console.error('Error solicitando permiso de ubicación:', err);
        return 'denied';
      }
    }

    // iOS maneja permisos automáticamente al usar Geolocation
    return 'granted';
  }

  /**
   * Verifica el estado actual de los permisos de ubicación
   * @returns Promise con el estado del permiso
   */
  async checkLocationPermissions(): Promise<LocationPermissionStatus> {
    if (Platform.OS === 'android') {
      try {
        const hasPermission = await PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        );
        return hasPermission ? 'granted' : 'undetermined';
      } catch (err) {
        console.error('Error verificando permiso de ubicación:', err);
        return 'undetermined';
      }
    }

    return 'granted';
  }

  /**
   * Obtiene la ubicación actual del usuario con fallback a última ubicación
   * @param preferLastKnown Si es true, intenta primero con última ubicación conocida (más rápido)
   * @returns Promise con las coordenadas
   */
  async getCurrentLocation(preferLastKnown: boolean = false): Promise<Coordinates> {
    // Si se prefiere última ubicación conocida, intentar primero
    if (preferLastKnown) {
      try {
        const lastKnown = await this.getLastKnownLocation();
        if (lastKnown) {
          console.log('✅ Usando última ubicación conocida (rápido)');
          return lastKnown;
        }
      } catch (error) {
        console.log('⚠️ No hay última ubicación, obteniendo ubicación actual...');
      }
    }

    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        (position) => {
          console.log('✅ Ubicación actual obtenida');
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        async (error) => {
          console.error('❌ Error getCurrentPosition:', error.code, error.message);
          
          // FALLBACK: Intentar con última ubicación conocida
          if (!preferLastKnown) {
            try {
              const lastKnown = await this.getLastKnownLocation();
              if (lastKnown) {
                console.log('✅ Fallback: usando última ubicación conocida');
                resolve(lastKnown);
                return;
              }
            } catch (fallbackError) {
              console.error('❌ Fallback también falló:', fallbackError);
            }
          }

          // Si todo falla, rechazar con error legible
          const locationError: LocationError = {
            code: error.code,
            message: this.getErrorMessage(error.code),
          };
          reject(locationError);
        },
        {
          enableHighAccuracy: false, // Cambiado a false para ser más rápido
          timeout: 30000, // Aumentado de 15s a 30s
          maximumAge: 60000, // Acepta ubicaciones de hasta 1 minuto
        }
      );
    });
  }

  /**
   * Obtiene la última ubicación conocida (más rápido que GPS)
   * @returns Promise con coordenadas o null si no hay
   */
  private getLastKnownLocation(): Promise<Coordinates | null> {
    return new Promise((resolve) => {
      Geolocation.getCurrentPosition(
        (position) => {
          resolve({
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        () => {
          resolve(null);
        },
        {
          enableHighAccuracy: false,
          timeout: 5000, // Timeout corto para última ubicación
          maximumAge: 300000, // Acepta ubicaciones de hasta 5 minutos
        }
      );
    });
  }

  /**
   * Obtiene un mensaje de error legible según el código
   */
  private getErrorMessage(code: number): string {
    switch (code) {
      case 1:
        return 'Permiso de ubicación denegado. Por favor, habilita el acceso a la ubicación en la configuración.';
      case 2:
        return 'No se pudo obtener tu ubicación. Por favor, verifica que el GPS esté activado.';
      case 3:
        return 'Tiempo de espera agotado al obtener la ubicación. Intenta de nuevo.';
      default:
        return 'Error desconocido al obtener la ubicación.';
    }
  }

  /**
   * Calcula la distancia entre dos puntos en kilómetros (fórmula de Haversine)
   */
  calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Radio de la Tierra en km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
        Math.cos(this.toRad(lat2)) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

export default new LocationService();
