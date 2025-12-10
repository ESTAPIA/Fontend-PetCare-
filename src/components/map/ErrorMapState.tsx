// src/components/map/ErrorMapState.tsx
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { useTheme } from '../../contexts/ThemeContext';
import type { ErrorMapa } from '../../models';

/**
 * Componente de Error para MapScreen
 * 
 * Heurísticas de Nielsen aplicadas:
 * #1 Visibilidad del estado: Muestra claramente el tipo de error ocurrido
 * #2 Relación con el mundo real: Usa lenguaje claro y familiar para el usuario
 * #3 Control y libertad: Ofrece botones de acción claros (Reintentar, Ir a Config)
 * #5 Reconocimiento vs recuerdo: Iconos descriptivos que facilitan comprensión
 * #8 Ayuda y documentación: Mensajes claros con soluciones sugeridas
 * 
 * @component
 */

interface ErrorMapStateProps {
  error: ErrorMapa | null;
  visible: boolean;
  onClose: () => void;
  onAction: () => void;
}

export const ErrorMapState: React.FC<ErrorMapStateProps> = ({
  error,
  visible,
  onClose,
  onAction,
}) => {
  const { colors } = useTheme();

  if (!error) return null;

  // Configuración visual según tipo de error (Heurística #5: Reconocimiento)
  const getErrorConfig = () => {
    switch (error.tipo) {
      case 'permission_denied':
        return {
          icon: 'lock-closed' as const,
          iconColor: '#FF6B6B',
          title: '🔒 Permisos de Ubicación',
          backgroundColor: '#FFE5E5',
        };
      case 'location_unavailable':
        return {
          icon: 'location-outline' as const,
          iconColor: '#FFA726',
          title: '📍 Ubicación No Disponible',
          backgroundColor: '#FFF3E0',
        };
      case 'network_error':
        return {
          icon: 'cloud-offline' as const,
          iconColor: '#42A5F5',
          title: '🌐 Sin Conexión',
          backgroundColor: '#E3F2FD',
        };
      case 'api_error':
        return {
          icon: 'server' as const,
          iconColor: '#AB47BC',
          title: '⚙️ Error del Servicio',
          backgroundColor: '#F3E5F5',
        };
      default:
        return {
          icon: 'alert-circle' as const,
          iconColor: '#EF5350',
          title: '⚠️ Error',
          backgroundColor: '#FFEBEE',
        };
    }
  };

  const config = getErrorConfig();

  // Texto del botón de acción (Heurística #2: Lenguaje claro)
  const getActionButtonText = () => {
    if (error.accion) return error.accion;
    
    switch (error.tipo) {
      case 'permission_denied':
        return 'Ir a Configuración';
      case 'network_error':
      case 'api_error':
      case 'location_unavailable':
        return 'Reintentar';
      default:
        return 'Aceptar';
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.container, { backgroundColor: colors.surface }]}>
          {/* Icono de error (Heurística #5: Reconocimiento visual) */}
          <View
            style={[
              styles.iconContainer,
              { backgroundColor: config.backgroundColor },
            ]}
          >
            <Icon name={config.icon} size={48} color={config.iconColor} />
          </View>

          {/* Título del error */}
          <Text style={[styles.title, { color: colors.text }]}>
            {config.title}
          </Text>

          {/* Mensaje descriptivo (Heurística #8: Ayuda clara) */}
          <Text style={[styles.message, { color: colors.textSecondary }]}>
            {error.mensaje}
          </Text>

          {/* Información adicional según tipo */}
          {error.tipo === 'permission_denied' && (
            <View style={[styles.helpBox, { backgroundColor: config.backgroundColor }]}>
              <Icon name="information-circle" size={20} color={config.iconColor} />
              <Text style={[styles.helpText, { color: config.iconColor }]}>
                PetCare necesita acceso a tu ubicación para mostrarte veterinarias cercanas
              </Text>
            </View>
          )}

          {error.tipo === 'network_error' && (
            <View style={[styles.helpBox, { backgroundColor: config.backgroundColor }]}>
              <Icon name="information-circle" size={20} color={config.iconColor} />
              <Text style={[styles.helpText, { color: config.iconColor }]}>
                Verifica tu conexión WiFi o datos móviles e intenta nuevamente
              </Text>
            </View>
          )}

          {error.tipo === 'location_unavailable' && (
            <View style={[styles.helpBox, { backgroundColor: config.backgroundColor }]}>
              <Icon name="information-circle" size={20} color={config.iconColor} />
              <Text style={[styles.helpText, { color: config.iconColor }]}>
                Asegúrate de que el GPS esté activado y tengas señal
              </Text>
            </View>
          )}

          {/* Botones de acción (Heurística #3: Control y libertad) */}
          <View style={styles.buttonContainer}>
            {/* Botón secundario: Cerrar */}
            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonSecondary,
                { borderColor: colors.border },
              ]}
              onPress={onClose}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonTextSecondary, { color: colors.textSecondary }]}>
                Cerrar
              </Text>
            </TouchableOpacity>

            {/* Botón primario: Acción principal */}
            <TouchableOpacity
              style={[
                styles.button,
                styles.buttonPrimary,
                { backgroundColor: colors.primary },
              ]}
              onPress={onAction}
              activeOpacity={0.7}
            >
              <Text style={styles.buttonTextPrimary}>
                {getActionButtonText()}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  container: {
    width: '100%',
    maxWidth: 380,
    borderRadius: 24,
    padding: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 16,
  },
  iconContainer: {
    width: 96,
    height: 96,
    borderRadius: 48,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 12,
    textAlign: 'center',
  },
  message: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 20,
  },
  helpBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 14,
    borderRadius: 12,
    marginBottom: 24,
    width: '100%',
  },
  helpText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    marginLeft: 10,
    fontWeight: '500',
  },
  buttonContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  button: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonSecondary: {
    borderWidth: 1.5,
    backgroundColor: 'transparent',
  },
  buttonPrimary: {
    // backgroundColor set dinamically
  },
  buttonTextSecondary: {
    fontSize: 16,
    fontWeight: '600',
  },
  buttonTextPrimary: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
