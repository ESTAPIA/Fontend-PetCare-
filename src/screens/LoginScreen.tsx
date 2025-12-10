import React, { useState, useEffect, useRef } from 'react';
import { 
  View, 
  Text, 
  TextInput, 
  StyleSheet, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView, 
  TouchableOpacity,
  Modal,
  Image
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRoute } from '@react-navigation/native';
import Toast from 'react-native-toast-message';
import { CustomButton } from '../components/common/CustomButton';
import { BackgroundPattern } from '../components/common/BackgroundPattern';
import { SwipeableScreen } from '../components/common/SwipeableScreen';
import { useTheme } from '../contexts/ThemeContext';
import authService from '../services/authService';
import userService from '../services/userService';
import { useAuth } from '../navigation/AppNavigator';
import { PasswordRecoverySteps } from '../components/auth/PasswordRecoverySteps.tsx';
import Icon from 'react-native-vector-icons/MaterialIcons';

// Tipos para parámetros de navegación
interface LoginScreenParams {
  mode?: 'login' | 'register';
}

export const LoginScreen = ({ navigation }: any) => {
  const { login } = useAuth();
  const { colors, fonts } = useTheme();
  const insets = useSafeAreaInsets();
  const route = useRoute();
  const params = route.params as LoginScreenParams | undefined;
  
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  
  // Ref para controlar el timeout de cold start
  const coldStartTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const coldStartToastShown = useRef(false);
  
  // ✅ Inicializar modo según parámetros de navegación
  useEffect(() => {
    if (params?.mode === 'register') {
      setIsRegisterMode(true);
    }
  }, [params?.mode]);
  const [alias, setAlias] = useState('');
  const [email, setEmail] = useState('');
  const [contrasena, setContrasena] = useState('');
  const [confirmarContrasena, setConfirmarContrasena] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Estados para recuperación de contraseña
  const [modalRecuperacionVisible, setModalRecuperacionVisible] = useState(false);
  const [pasoRecuperacion, setPasoRecuperacion] = useState<1 | 2 | 3>(1);
  const [emailRecuperacion, setEmailRecuperacion] = useState('');
  const [codigoRecuperacion, setCodigoRecuperacion] = useState('');
  const [nuevaContrasena, setNuevaContrasena] = useState('');
  const [confirmarNuevaContrasena, setConfirmarNuevaContrasena] = useState('');
  const [loadingRecuperacion, setLoadingRecuperacion] = useState(false);
  const [errorModalRecuperacion, setErrorModalRecuperacion] = useState('');
  const [mensajeExitoModal, setMensajeExitoModal] = useState('');

  const handleLogin = async () => {
    if (!alias || !contrasena) {
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Por favor completa todos los campos',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);
    coldStartToastShown.current = false;
    
    // ⏱️ Timeout para cold start - mostrar mensaje después de 8 segundos
    coldStartTimeoutRef.current = setTimeout(() => {
      if (!coldStartToastShown.current) {
        coldStartToastShown.current = true;
        Toast.show({
          type: 'info',
          text1: '⏳ Un momento...',
          text2: 'El servidor está iniciando. Por favor espera unos segundos.',
          position: 'top',
          visibilityTime: 10000,
        });
      }
    }, 8000);
    
    try {
      console.log('🔐 Iniciando sesión para:', alias);
      const response = await authService.login({ alias, contrasena });
      
      // Limpiar timeout si la respuesta llegó
      if (coldStartTimeoutRef.current) {
        clearTimeout(coldStartTimeoutRef.current);
        coldStartTimeoutRef.current = null;
      }
      
      console.log('✅ Login exitoso, obteniendo perfil completo...');
      
      // ✅ CRÍTICO: Obtener ID del usuario desde el perfil
      const profile = await userService.getProfile(response.token);
      console.log('👤 Perfil obtenido:', {
        id: profile.id,
        alias: profile.alias,
        email: profile.email,
      });
      
      // Ocultar cualquier toast de cold start
      Toast.hide();
      
      Toast.show({
        type: 'success',
        text1: '¡Bienvenido! 🎉',
        text2: response.mensaje || 'Inicio de sesión exitoso',
        position: 'top',
        visibilityTime: 2000,
      });
      
      login({
        id: profile.id, // ✅ INCLUIR ID
        token: response.token,
        alias: response.alias,
        email: response.email,
        fotoPerfil: profile.fotoPerfil || null,
      });
      
      console.log('✅ UserInfo guardado en contexto con ID:', profile.id);
      
      setTimeout(() => {
        navigation.navigate('Inicio');
      }, 500);
      
    } catch (error: any) {
      // Limpiar timeout en caso de error
      if (coldStartTimeoutRef.current) {
        clearTimeout(coldStartTimeoutRef.current);
        coldStartTimeoutRef.current = null;
      }
      
      // Ocultar toast de cold start si existe
      Toast.hide();
      
      const errorMessage = error.message || '';
      
      // 🔍 Parsear mensaje de error del backend para mostrar mensaje específico
      if (errorMessage.toLowerCase().includes('usuario no encontrado')) {
        // Caso: Usuario no existe
        Toast.show({
          type: 'error',
          text1: '❌ Usuario no encontrado',
          text2: 'Este usuario no está registrado. ¿Quieres crear una cuenta?',
          position: 'top',
          visibilityTime: 5000,
          onPress: () => {
            Toast.hide();
            setIsRegisterMode(true);
          },
        });
      } else if (errorMessage.toLowerCase().includes('contraseña incorrecta')) {
        // Caso: Contraseña incorrecta
        Toast.show({
          type: 'error',
          text1: '🔐 Contraseña incorrecta',
          text2: 'La contraseña no es válida. ¿Olvidaste tu contraseña?',
          position: 'top',
          visibilityTime: 5000,
          onPress: () => {
            Toast.hide();
            abrirModalRecuperacion();
          },
        });
      } else if (errorMessage.toLowerCase().includes('usuario inactivo')) {
        // Caso: Usuario inactivo (por si acaso)
        Toast.show({
          type: 'error',
          text1: '⚠️ Cuenta desactivada',
          text2: 'Tu cuenta está desactivada. Contacta a soporte.',
          position: 'top',
          visibilityTime: 4000,
        });
      } else {
        // Caso: Error genérico o de conexión
        Toast.show({
          type: 'error',
          text1: '❌ Error de conexión',
          text2: 'No se pudo conectar con el servidor. Por favor verifica tu conexión a internet.',
          position: 'top',
          visibilityTime: 4000,
        });
      }
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    if (!alias || !email || !contrasena || !confirmarContrasena) {
      Toast.show({
        type: 'error',
        text1: 'Campos incompletos',
        text2: 'Por favor completa todos los campos',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      Toast.show({
        type: 'error',
        text1: 'Email inválido',
        text2: 'Por favor ingresa un email válido',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    if (contrasena.length < 6) {
      Toast.show({
        type: 'error',
        text1: 'Contraseña muy corta',
        text2: 'La contraseña debe tener al menos 6 caracteres',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    if (contrasena !== confirmarContrasena) {
      Toast.show({
        type: 'error',
        text1: 'Contraseñas no coinciden',
        text2: 'Las contraseñas deben ser iguales',
        position: 'top',
        visibilityTime: 3000,
      });
      return;
    }

    setLoading(true);
    try {
      console.log('📝 Registrando usuario:', alias);
      const response = await authService.register({ alias, email, contrasena });
      console.log('✅ Registro exitoso, obteniendo perfil completo...');
      
      // ✅ CRÍTICO: Obtener ID del usuario desde el perfil
      const profile = await userService.getProfile(response.token);
      console.log('👤 Perfil obtenido:', {
        id: profile.id,
        alias: profile.alias,
        email: profile.email,
      });
      
      Toast.show({
        type: 'success',
        text1: '¡Registro exitoso! 🎉',
        text2: response.mensaje,
        position: 'top',
        visibilityTime: 2000,
      });
      
      login({
        id: profile.id, // ✅ INCLUIR ID
        token: response.token,
        alias: response.alias,
        email: response.email,
        fotoPerfil: profile.fotoPerfil || null,
      });
      
      console.log('✅ UserInfo guardado en contexto con ID:', profile.id);
      
      setTimeout(() => {
        navigation.navigate('Inicio');
      }, 500);
      
    } catch (error: any) {
      const errorMessage = error.message || 'Error al registrarse';
      let errorTitle = 'Error de registro';
      
      if (errorMessage.toLowerCase().includes('email') && errorMessage.toLowerCase().includes('registrado')) {
        errorTitle = 'Email ya registrado';
      } else if (errorMessage.toLowerCase().includes('alias')) {
        errorTitle = 'Usuario ya existe';
      }
      
      Toast.show({
        type: 'error',
        text1: errorTitle,
        text2: errorMessage,
        position: 'top',
        visibilityTime: 3500,
      });
    } finally {
      setLoading(false);
    }
  };

  const abrirModalRecuperacion = () => {
    setPasoRecuperacion(1);
    setEmailRecuperacion('');
    setCodigoRecuperacion('');
    setNuevaContrasena('');
    setConfirmarNuevaContrasena('');
    setErrorModalRecuperacion('');
    setMensajeExitoModal('');
    setModalRecuperacionVisible(true);
  };

  const cerrarModalRecuperacion = () => {
    Toast.hide();
    setModalRecuperacionVisible(false);
    setPasoRecuperacion(1);
    setEmailRecuperacion('');
    setCodigoRecuperacion('');
    setNuevaContrasena('');
    setConfirmarNuevaContrasena('');
    setErrorModalRecuperacion('');
    setMensajeExitoModal('');
  };

  const solicitarCodigo = async () => {
    setErrorModalRecuperacion('');
    setMensajeExitoModal('');
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(emailRecuperacion)) {
      setErrorModalRecuperacion('Por favor ingresa un email válido');
      return;
    }

    setLoadingRecuperacion(true);
    try {
      const response = await authService.solicitarCodigoRecuperacion(emailRecuperacion);
      
      setMensajeExitoModal('📧 Código enviado. Revisa tu email (puede estar en spam)');
      setTimeout(() => {
        setMensajeExitoModal('');
        setPasoRecuperacion(2);
      }, 2000);
    } catch (error: any) {
      setErrorModalRecuperacion(error.message || 'No se pudo enviar el código');
    } finally {
      setLoadingRecuperacion(false);
    }
  };

  const verificarCodigo = async () => {
    setErrorModalRecuperacion('');
    setMensajeExitoModal('');
    
    if (codigoRecuperacion.length !== 6) {
      setErrorModalRecuperacion('El código debe tener 6 dígitos');
      return;
    }

    setLoadingRecuperacion(true);
    try {
      await authService.verificarCodigoRecuperacion(emailRecuperacion, codigoRecuperacion);
      
      setMensajeExitoModal('✅ Código válido');
      setTimeout(() => {
        setMensajeExitoModal('');
        setPasoRecuperacion(3);
      }, 1500);
    } catch (error: any) {
      setErrorModalRecuperacion(error.message || 'El código es inválido o expiró');
    } finally {
      setLoadingRecuperacion(false);
    }
  };

  const restablecerContrasena = async () => {
    setErrorModalRecuperacion('');
    
    if (nuevaContrasena.length < 6) {
      setErrorModalRecuperacion('La contraseña debe tener al menos 6 caracteres');
      return;
    }

    if (nuevaContrasena !== confirmarNuevaContrasena) {
      setErrorModalRecuperacion('Las contraseñas no coinciden');
      return;
    }

    setLoadingRecuperacion(true);
    try {
      await authService.restablecerContrasena(emailRecuperacion, codigoRecuperacion, nuevaContrasena);
      
      cerrarModalRecuperacion();
      
      setTimeout(() => {
        Toast.show({
          type: 'success',
          text1: '🎉 ¡Contraseña actualizada!',
          text2: 'Ya puedes iniciar sesión con tu nueva contraseña',
          position: 'top',
          visibilityTime: 3000,
        });
      }, 300);
    } catch (error: any) {
      setErrorModalRecuperacion(error.message || 'No se pudo restablecer la contraseña');
    } finally {
      setLoadingRecuperacion(false);
    }
  };

  const switchMode = () => {
    setIsRegisterMode(!isRegisterMode);
    setAlias('');
    setEmail('');
    setContrasena('');
    setConfirmarContrasena('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  return (
    <SwipeableScreen onSwipeRight={() => navigation.navigate('Mapa')}>
      <BackgroundPattern>
        <KeyboardAvoidingView 
          style={{ flex: 1 }} 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
        >
          <ScrollView 
            contentContainerStyle={[
              styles.scrollContent,
              { 
                paddingTop: Math.max(insets.top + 40, 60), 
                paddingBottom: Math.max(insets.bottom + 20, 40) 
              }
            ]}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.content}>
              
              <View style={styles.logoContainer}>
                <Image 
                  source={require('../assets/login_logo.png')} 
                  style={styles.logo}
                  accessibilityLabel="Logo de PetCare - Aplicación de cuidado de mascotas"
                  resizeMode="contain"
                />
              </View>

              {isRegisterMode && (
                <Text style={[styles.title, { 
                  fontSize: fonts.title * 1.3,
                  color: colors.primary 
                }]}>
                  Crear Cuenta
                </Text>
              )}
              
              <Text style={[styles.subtitle, { 
                fontSize: fonts.body,
                color: colors.textSecondary 
              }]}>
                {isRegisterMode 
                  ? 'Únete a PetCare y cuida mejor de tus mascotas' 
                  : 'Inicia sesión para acceder a todas las funciones'}
              </Text>

              <View style={styles.form}>
                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: colors.text, fontSize: fonts.caption }]}>
                    Usuario <Text style={styles.required}>*</Text>
                  </Text>
                  <TextInput
                    style={[styles.input, { 
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                      color: colors.text,
                      fontSize: fonts.body 
                    }]}
                    placeholder="Ingresa tu usuario"
                    value={alias}
                    onChangeText={setAlias}
                    autoCapitalize="none"
                    placeholderTextColor={colors.textSecondary}
                    accessibilityLabel="Campo de nombre de usuario"
                    accessibilityHint="Ingresa tu nombre de usuario para iniciar sesión"
                  />
                </View>

                {isRegisterMode && (
                  <View style={styles.inputContainer}>
                    <Text style={[styles.inputLabel, { color: colors.text, fontSize: fonts.caption }]}>
                      Correo electrónico <Text style={styles.required}>*</Text>
                    </Text>
                    <TextInput
                      style={[styles.input, { 
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                        fontSize: fonts.body 
                      }]}
                      placeholder="tu-email@ejemplo.com"
                      value={email}
                      onChangeText={setEmail}
                      autoCapitalize="none"
                      keyboardType="email-address"
                      placeholderTextColor={colors.textSecondary}
                      accessibilityLabel="Campo de correo electrónico"
                      accessibilityHint="Ingresa tu correo electrónico para crear cuenta"
                    />
                  </View>
                )}

                <View style={styles.inputContainer}>
                  <Text style={[styles.inputLabel, { color: colors.text, fontSize: fonts.caption }]}>
                    Contraseña <Text style={styles.required}>*</Text>
                  </Text>
                  <View style={styles.passwordContainer}>
                    <TextInput
                      style={[styles.passwordInput, { 
                        backgroundColor: colors.surface,
                        borderColor: colors.border,
                        color: colors.text,
                        fontSize: fonts.body 
                      }]}
                      placeholder={isRegisterMode ? "Mínimo 6 caracteres" : "Ingresa tu contraseña"}
                      value={contrasena}
                      onChangeText={setContrasena}
                      secureTextEntry={!showPassword}
                      placeholderTextColor={colors.textSecondary}
                      accessibilityLabel="Campo de contraseña"
                      accessibilityHint={isRegisterMode ? "Crea una contraseña de al menos 6 caracteres" : "Ingresa tu contraseña"}
                    />
                    <TouchableOpacity
                      style={styles.eyeIcon}
                      onPress={() => setShowPassword(!showPassword)}
                      accessibilityLabel={showPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                      accessibilityRole="button"
                    >
                      <Icon 
                        name={showPassword ? "visibility-off" : "visibility"} 
                        size={22} 
                        color={colors.textSecondary}
                      />
                    </TouchableOpacity>
                  </View>
                </View>

                {isRegisterMode && (
                  <View style={styles.inputContainer}>
                    <Text style={[styles.inputLabel, { color: colors.text, fontSize: fonts.caption }]}>
                      Confirmar contraseña <Text style={styles.required}>*</Text>
                    </Text>
                    <View style={styles.passwordContainer}>
                      <TextInput
                        style={[styles.passwordInput, { 
                          backgroundColor: colors.surface,
                          borderColor: colors.border,
                          color: colors.text,
                          fontSize: fonts.body 
                        }]}
                        placeholder="Repite tu contraseña"
                        value={confirmarContrasena}
                        onChangeText={setConfirmarContrasena}
                        secureTextEntry={!showConfirmPassword}
                        placeholderTextColor={colors.textSecondary}
                        accessibilityLabel="Campo de confirmación de contraseña"
                        accessibilityHint="Repite la contraseña para confirmar"
                      />
                      <TouchableOpacity
                        style={styles.eyeIcon}
                        onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                        accessibilityLabel={showConfirmPassword ? "Ocultar contraseña" : "Mostrar contraseña"}
                        accessibilityRole="button"
                      >
                        <Icon 
                          name={showConfirmPassword ? "visibility-off" : "visibility"} 
                          size={22} 
                          color={colors.textSecondary}
                        />
                      </TouchableOpacity>
                    </View>
                  </View>
                )}

                {!isRegisterMode && (
                  <TouchableOpacity 
                    onPress={abrirModalRecuperacion} 
                    style={styles.forgotPasswordContainer}
                    accessibilityLabel="Recuperar contraseña"
                    accessibilityRole="button"
                  >
                    <Icon name="help-outline" size={16} color={colors.primary} style={styles.forgotPasswordIcon} />
                    <Text style={[styles.forgotPasswordText, { 
                      fontSize: fonts.caption,
                      color: colors.primary 
                    }]}>
                      ¿Olvidaste tu contraseña?
                    </Text>
                  </TouchableOpacity>
                )}

                <CustomButton
                  title={isRegisterMode ? "Registrarse" : "Iniciar Sesión"}
                  onPress={isRegisterMode ? handleRegister : handleLogin}
                  loading={loading}
                  style={styles.button}
                />

                {!isRegisterMode && (
                  <>
                    <View style={styles.dividerContainer}>
                      <View style={[styles.divider, { backgroundColor: colors.border }]} />
                      <Text style={[styles.dividerText, { color: colors.textSecondary, fontSize: fonts.caption }]}>o</Text>
                      <View style={[styles.divider, { backgroundColor: colors.border }]} />
                    </View>
                    <TouchableOpacity 
                      onPress={() => navigation.navigate('Inicio')}
                      style={styles.guestButton}
                      accessibilityLabel="Continuar sin iniciar sesión"
                      accessibilityRole="button"
                    >
                      <Icon name="person-outline" size={18} color={colors.textSecondary} />
                      <Text style={[styles.guestText, { 
                        fontSize: fonts.caption,
                        color: colors.textSecondary 
                      }]}>
                        Continúa explorando como invitado
                      </Text>
                    </TouchableOpacity>
                  </>
                )}

                <View style={styles.switchContainer}>
                  <Text style={[styles.switchText, { 
                    fontSize: fonts.caption,
                    color: colors.textSecondary 
                  }]}>
                    {isRegisterMode ? '¿Ya tienes cuenta? ' : '¿No tienes cuenta? '}
                  </Text>
                  <TouchableOpacity 
                    onPress={switchMode}
                    accessibilityLabel={isRegisterMode ? "Ir a inicio de sesión" : "Ir a registro"}
                    accessibilityRole="button"
                  >
                    <Text style={[styles.switchLink, { 
                      fontSize: fonts.caption,
                      color: colors.primary,
                      fontWeight: '700'
                    }]}>
                      {isRegisterMode ? 'Inicia sesión' : 'Regístrate'}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Modal de Recuperación de Contraseña */}
        <Modal
          visible={modalRecuperacionVisible}
          animationType="slide"
          transparent={true}
          onRequestClose={cerrarModalRecuperacion}
        >
          <View style={styles.modalOverlay}>
            <View style={[styles.modalContainer, { backgroundColor: colors.surface }]}>
              <View style={styles.modalTitleContainer}>
                <Icon 
                  name={pasoRecuperacion === 1 ? "lock-outline" : pasoRecuperacion === 2 ? "email" : "vpn-key"} 
                  size={28} 
                  color={colors.primary} 
                />
                <Text style={[styles.modalTitle, { fontSize: fonts.heading, color: colors.text }]}>
                  {pasoRecuperacion === 1 && 'Recuperar Contraseña'}
                  {pasoRecuperacion === 2 && 'Verificar Código'}
                  {pasoRecuperacion === 3 && 'Nueva Contraseña'}
                </Text>
              </View>

              {/* Indicador de Progreso */}
              <PasswordRecoverySteps currentStep={pasoRecuperacion} />

              {/* Paso 1: Solicitar código */}
              {pasoRecuperacion === 1 && (
                <>
                  <Text style={[styles.modalSubtitle, { fontSize: fonts.body, color: colors.textSecondary }]}>
                    Ingresa tu email y te enviaremos un código de 6 dígitos
                  </Text>
                  <TextInput
                    style={[styles.modalInput, { 
                      backgroundColor: colors.background,
                      borderColor: errorModalRecuperacion ? '#ef4444' : colors.border,
                      color: colors.text,
                      fontSize: fonts.body 
                    }]}
                    placeholder="tu-email@ejemplo.com"
                    value={emailRecuperacion}
                    onChangeText={(text) => {
                      setEmailRecuperacion(text);
                      setErrorModalRecuperacion('');
                    }}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    placeholderTextColor={colors.textSecondary}
                  />
                  {errorModalRecuperacion && (
                    <Text style={[styles.errorText, { color: '#ef4444', fontSize: fonts.caption }]}>
                      {errorModalRecuperacion}
                    </Text>
                  )}
                  {mensajeExitoModal && (
                    <Text style={[styles.successText, { color: '#22c55e', fontSize: fonts.caption }]}>
                      {mensajeExitoModal}
                    </Text>
                  )}
                  <CustomButton
                    title="Enviar código"
                    onPress={solicitarCodigo}
                    loading={loadingRecuperacion}
                    style={styles.modalButton}
                  />
                </>
              )}

              {/* Paso 2: Verificar código */}
              {pasoRecuperacion === 2 && (
                <>
                  <Text style={[styles.modalSubtitle, { fontSize: fonts.body, color: colors.textSecondary }]}>
                    Ingresa el código de 6 dígitos que enviamos a {emailRecuperacion}
                  </Text>
                  <TextInput
                    style={[styles.modalInput, { 
                      backgroundColor: colors.background,
                      borderColor: errorModalRecuperacion ? '#ef4444' : colors.border,
                      color: colors.text,
                      fontSize: fonts.body,
                      textAlign: 'center',
                      letterSpacing: 8
                    }]}
                    placeholder="000000"
                    value={codigoRecuperacion}
                    onChangeText={(text) => {
                      setCodigoRecuperacion(text);
                      setErrorModalRecuperacion('');
                    }}
                    keyboardType="number-pad"
                    maxLength={6}
                    placeholderTextColor={colors.textSecondary}
                  />
                  {errorModalRecuperacion && (
                    <Text style={[styles.errorText, { color: '#ef4444', fontSize: fonts.caption }]}>
                      {errorModalRecuperacion}
                    </Text>
                  )}
                  {mensajeExitoModal && (
                    <Text style={[styles.successText, { color: '#22c55e', fontSize: fonts.caption }]}>
                      {mensajeExitoModal}
                    </Text>
                  )}
                  <CustomButton
                    title="Verificar código"
                    onPress={verificarCodigo}
                    loading={loadingRecuperacion}
                    style={styles.modalButton}
                  />
                  <TouchableOpacity onPress={() => {
                    setPasoRecuperacion(1);
                    setErrorModalRecuperacion('');
                    setMensajeExitoModal('');
                  }} style={styles.backButton}>
                    <Text style={[styles.backButtonText, { fontSize: fonts.caption, color: colors.primary }]}>
                      ← Volver atrás
                    </Text>
                  </TouchableOpacity>
                </>
              )}

              {/* Paso 3: Nueva contraseña */}
              {pasoRecuperacion === 3 && (
                <>
                  <Text style={[styles.modalSubtitle, { fontSize: fonts.body, color: colors.textSecondary }]}>
                    Ingresa tu nueva contraseña (mínimo 6 caracteres)
                  </Text>
                  <TextInput
                    style={[styles.modalInput, { 
                      backgroundColor: colors.background,
                      borderColor: errorModalRecuperacion ? '#ef4444' : colors.border,
                      color: colors.text,
                      fontSize: fonts.body 
                    }]}
                    placeholder="Nueva contraseña"
                    value={nuevaContrasena}
                    onChangeText={(text) => {
                      setNuevaContrasena(text);
                      setErrorModalRecuperacion('');
                    }}
                    secureTextEntry={true}
                    placeholderTextColor={colors.textSecondary}
                  />
                  <TextInput
                    style={[styles.modalInput, { 
                      backgroundColor: colors.background,
                      borderColor: errorModalRecuperacion ? '#ef4444' : colors.border,
                      color: colors.text,
                      fontSize: fonts.body 
                    }]}
                    placeholder="Confirmar nueva contraseña"
                    value={confirmarNuevaContrasena}
                    onChangeText={(text) => {
                      setConfirmarNuevaContrasena(text);
                      setErrorModalRecuperacion('');
                    }}
                    secureTextEntry={true}
                    placeholderTextColor={colors.textSecondary}
                  />
                  {errorModalRecuperacion && (
                    <Text style={[styles.errorText, { color: '#ef4444', fontSize: fonts.caption }]}>
                      {errorModalRecuperacion}
                    </Text>
                  )}
                  <CustomButton
                    title="Cambiar contraseña"
                    onPress={restablecerContrasena}
                    loading={loadingRecuperacion}
                    style={styles.modalButton}
                  />
                </>
              )}

              <TouchableOpacity onPress={cerrarModalRecuperacion} style={styles.cancelButton}>
                <Text style={[styles.cancelButtonText, { fontSize: fonts.body, color: colors.textSecondary }]}>
                  Cancelar
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      </BackgroundPattern>
    </SwipeableScreen>
  );
};

const styles = StyleSheet.create({
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'flex-start', 
  },
  content: {
    padding: 24,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logo: {
    width: 140,
    height: 140,
  },
  title: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    textAlign: 'center',
    marginBottom: 40,
  },
  form: {
    gap: 16,
  },
  inputContainer: {
    gap: 6,
  },
  inputLabel: {
    fontWeight: '600',
    marginLeft: 4,
  },
  required: {
    color: '#ef4444',
  },
  input: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  passwordContainer: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  passwordInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    paddingRight: 50,
    borderRadius: 12,
    borderWidth: 1,
  },
  eyeIcon: {
    position: 'absolute',
    right: 16,
    padding: 8,
  },
  forgotPasswordContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    marginTop: -8,
    gap: 4,
  },
  forgotPasswordIcon: {
    marginRight: 2,
  },
  forgotPasswordText: {
    fontWeight: '600',
  },
  button: {
    marginTop: 8,
  },
  guestButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 8,
  },
  guestText: {
    textAlign: 'center',
  },
  switchContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  switchText: {},
  switchLink: {
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContainer: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 16,
  },
  modalTitle: {
    fontWeight: 'bold',
    textAlign: 'center',
    marginLeft: 8,
  },
  modalTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  modalSubtitle: {
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalInput: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 16,
  },
  errorText: {
    marginTop: -8,
    marginBottom: 12,
    marginLeft: 4,
  },
  successText: {
    marginTop: -8,
    marginBottom: 12,
    marginLeft: 4,
    fontWeight: '600',
  },
  modalButton: {
    marginTop: 8,
  },
  backButton: {
    alignItems: 'center',
    marginTop: 16,
  },
  backButtonText: {
    fontWeight: '600',
  },
  cancelButton: {
    alignItems: 'center',
    marginTop: 20,
  },
  cancelButtonText: {
    fontWeight: '600',
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
  },
  divider: {
    flex: 1,
    height: 1,
  },
  dividerText: {
    marginHorizontal: 12,
    fontWeight: '500',
  },
});