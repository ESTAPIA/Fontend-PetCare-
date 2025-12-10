import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, ActivityIndicator } from 'react-native';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { ProfilePhotoEditor } from '../components/profile/ProfilePhotoEditor';
import { EditableInfoField } from '../components/profile/EditableInfoField';
import { ChangePasswordModal } from '../components/profile/ChangePasswordModal';
import { LogoutIcon, LockIcon, SettingsIcon } from '../components/common/TabIcons'; // ✅ Agregar SettingsIcon
import { useAuth } from '../navigation/AppNavigator';
import { useTheme } from '../contexts/ThemeContext';
import userService from '../services/userService';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/MaterialIcons'; // ✅ NUEVO

export const ProfileScreen = ({ navigation }: any) => {
  const { logout, userInfo, login } = useAuth();
  const { colors, fonts } = useTheme();
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showPasswordModal, setShowPasswordModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadProfile();
  }, []);

  const loadProfile = async () => {
    if (!userInfo?.token) {
      setLoading(false);
      return;
    }

    try {
      const profile = await userService.getProfile(userInfo.token);
      
      login({
        id: profile.id,
        token: userInfo.token,
        alias: profile.alias,
        email: profile.email,
        fotoPerfil: profile.fotoPerfil,
      });
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'No se pudo cargar el perfil',
        position: 'top',
        visibilityTime: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleLogoutConfirm = () => {
    setShowLogoutModal(false);
    
    Toast.show({
      type: 'success',
      text1: 'Sesión cerrada',
      text2: 'Has cerrado sesión exitosamente',
      position: 'top',
      visibilityTime: 2000,
    });

    setTimeout(() => {
      logout();
      navigation.goBack();
    }, 500);
  };

  const handlePhotoChange = async (photoUri: string) => {
    if (!userInfo?.token) return;

    try {
      const newPhotoUrl = await userService.updateProfilePhoto(userInfo.token, photoUri);
      
      login({
        id: userInfo.id,
        token: userInfo.token,
        alias: userInfo.alias,
        email: userInfo.email,
        fotoPerfil: newPhotoUrl,
      });

      Toast.show({
        type: 'success',
        text1: 'Foto actualizada',
        text2: 'Tu foto de perfil se actualizó correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error: any) {
      throw new Error(error.message || 'No se pudo actualizar la foto');
    }
  };

  const handleAliasChange = async (newAlias: string) => {
    if (!userInfo?.token) return;

    try {
      const response = await userService.updateProfile(userInfo.token, { alias: newAlias });
      
      const updatedToken = response.nuevoToken || userInfo.token;
      
      login({
        id: userInfo.id,
        token: updatedToken,
        alias: newAlias,
        email: userInfo.email,
        fotoPerfil: userInfo.fotoPerfil,
      });

      Toast.show({
        type: 'success',
        text1: 'Usuario actualizado',
        text2: response.nuevoToken 
          ? 'Tu nombre de usuario se actualizó. Sesión renovada.' 
          : 'Tu nombre de usuario se actualizó correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error: any) {
      throw new Error(error.message || 'No se pudo actualizar el usuario');
    }
  };

  const handleEmailChange = async (newEmail: string) => {
    if (!userInfo?.token) return;

    try {
      const response = await userService.updateProfile(userInfo.token, { email: newEmail });
      
      login({
        id: userInfo.id,
        token: userInfo.token,
        alias: userInfo.alias,
        email: newEmail,
        fotoPerfil: userInfo.fotoPerfil,
      });

      Toast.show({
        type: 'success',
        text1: 'Email actualizado',
        text2: 'Tu correo electrónico se actualizó correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error: any) {
      throw new Error(error.message || 'No se pudo actualizar el email');
    }
  };

  const handlePasswordChange = async (
    currentPassword: string,
    newPassword: string,
    confirmPassword: string
  ) => {
    if (!userInfo?.token) return;

    try {
      await userService.changePassword(userInfo.token, {
        contrasenaActual: currentPassword,
        contrasenaNueva: newPassword,
        contrasenaConfirmacion: confirmPassword,
      });

      Toast.show({
        type: 'success',
        text1: 'Contraseña actualizada',
        text2: 'Tu contraseña se cambió correctamente',
        position: 'top',
        visibilityTime: 2000,
      });
    } catch (error: any) {
      throw new Error(error.message || 'No se pudo cambiar la contraseña');
    }
  };

  const validateAlias = (value: string): string | null => {
    if (!value.trim()) {
      return 'El usuario no puede estar vacío';
    }
    if (value.length < 3 || value.length > 50) {
      return 'El usuario debe tener entre 3 y 50 caracteres';
    }
    return null;
  };

  const validateEmail = (value: string): string | null => {
    if (!value.trim()) {
      return 'El email no puede estar vacío';
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return 'Email inválido';
    }
    return null;
  };

  if (loading) {
    return (
      <BackgroundPattern>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.loadingText, { 
            fontSize: fonts.body,
            color: colors.textSecondary 
          }]}>
            Cargando perfil...
          </Text>
        </View>
      </BackgroundPattern>
    );
  }

  return (
    <BackgroundPattern>
      <ScrollView 
        style={styles.container}
        contentContainerStyle={styles.content}
      >
        {/* Header del perfil con foto editable */}
        <View style={styles.header}>
          <ProfilePhotoEditor
            photoUrl={userInfo?.fotoPerfil}
            onPhotoChange={handlePhotoChange}
          />
          <Text style={[styles.title, { 
            fontSize: fonts.title, 
            color: colors.text 
          }]}>
            Mi Perfil
          </Text>
        </View>

        {/* Información del usuario editable */}
        <View style={[styles.section, { 
          backgroundColor: colors.surface,
          shadowColor: colors.shadow 
        }]}>
          <EditableInfoField
            iconType="user"
            label="Usuario"
            value={userInfo?.alias || 'Usuario'}
            onSave={handleAliasChange}
            placeholder="Ingresa tu usuario"
            validation={validateAlias}
          />

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <EditableInfoField
            iconType="email"
            label="Correo electrónico"
            value={userInfo?.email || 'usuario@email.com'}
            onSave={handleEmailChange}
            placeholder="Ingresa tu email"
            keyboardType="email-address"
            validation={validateEmail}
          />
        </View>

        {/* Sección de Seguridad */}
        <View style={[styles.section, { 
          backgroundColor: colors.surface,
          shadowColor: colors.shadow 
        }]}>
          <Text style={[styles.sectionTitle, { 
            fontSize: fonts.subheading,
            color: colors.text 
          }]}>
            Seguridad
          </Text>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => setShowPasswordModal(true)}
          >
            <View style={styles.settingLeft}>
              <LockIcon color={colors.primary} size={20} />
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { 
                  fontSize: fonts.body,
                  color: colors.text 
                }]}>
                  Contraseña
                </Text>
                <Text style={[styles.settingValue, { 
                  fontSize: fonts.body,
                  color: colors.textSecondary 
                }]}>
                  ••••••••
                </Text>
              </View>
            </View>
            <Icon name="chevron-right" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* ✅ NUEVA SECCIÓN: Apariencia */}
        <View style={[styles.section, { 
          backgroundColor: colors.surface,
          shadowColor: colors.shadow 
        }]}>
          <Text style={[styles.sectionTitle, { 
            fontSize: fonts.subheading,
            color: colors.text 
          }]}>
            Apariencia
          </Text>

          <TouchableOpacity
            style={styles.settingRow}
            onPress={() => navigation.navigate('Settings')}
          >
            <View style={styles.settingLeft}>
              <SettingsIcon color={colors.primary} size={20} />
              <View style={styles.settingInfo}>
                <Text style={[styles.settingLabel, { 
                  fontSize: fonts.body,
                  color: colors.text 
                }]}>
                  Configuración de visualización
                </Text>
                <Text style={[styles.settingSubtext, { 
                  fontSize: fonts.caption,
                  color: colors.textSecondary 
                }]}>
                  Tamaño de letra, tema y más
                </Text>
              </View>
            </View>
            <Icon name="chevron-right" size={24} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Botón de cerrar sesión */}
        <TouchableOpacity
          style={[styles.logoutButton, { 
            backgroundColor: colors.surface,
            borderColor: colors.error,
            shadowColor: colors.shadow 
          }]}
          onPress={() => setShowLogoutModal(true)}
        >
          <View style={styles.logoutIconContainer}>
            <LogoutIcon color={colors.error} size={20} />
          </View>
          <Text style={[styles.logoutText, { 
            fontSize: fonts.body,
            color: colors.error 
          }]}>
            Cerrar Sesión
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Modal de confirmación de logout */}
      <ConfirmModal
        visible={showLogoutModal}
        title="¿Cerrar sesión?"
        message="¿Estás seguro que deseas cerrar sesión? Tendrás que volver a iniciar sesión para acceder a todas las funciones."
        confirmText="Cerrar sesión"
        cancelText="Cancelar"
        onConfirm={handleLogoutConfirm}
        onCancel={() => setShowLogoutModal(false)}
        iconType="logout"
        confirmColor={colors.error}
      />

      {/* Modal de cambiar contraseña */}
      <ChangePasswordModal
        visible={showPasswordModal}
        onClose={() => setShowPasswordModal(false)}
        onSubmit={handlePasswordChange}
      />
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
  title: {
    fontWeight: 'bold',
  },
  section: {
    borderRadius: 16,
    marginBottom: 24,
    padding: 20,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  divider: {
    height: 1,
    marginVertical: 20,
  },
  // ✅ RENOMBRADO: passwordRow → settingRow (más genérico)
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 4,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingInfo: {
    marginLeft: 12,
    flex: 1,
  },
  settingLabel: {
    fontWeight: '600',
    marginBottom: 2,
  },
  settingValue: {
    fontSize: 18,
    letterSpacing: 2,
  },
  // ✅ NUEVO: Para el subtexto de configuración
  settingSubtext: {
    marginTop: 2,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 2,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutIconContainer: {
    marginRight: 8,
  },
  logoutText: {
    fontWeight: '600',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
  },
});
