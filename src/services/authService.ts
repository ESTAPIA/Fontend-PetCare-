import { API_CONFIG, getFullUrl } from './api.config';

export interface LoginCredentials {
  alias: string;
  contrasena: string;
}

export interface RegisterCredentials {
  alias: string;
  email: string;
  contrasena: string;
}

export interface LoginResponse {
  token: string;
  alias: string;
  email: string;
  mensaje: string;
}

export interface RegisterResponse {
  token: string;
  alias: string;
  email: string;
  mensaje: string;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  path: string;
}

// ✅ NUEVO: Interfaces para recuperación de contraseña
export interface SolicitarCodigoResponse {
  mensaje: string;
  email: string;
}

export interface VerificarCodigoResponse {
  mensaje: string;
  puedeRestablecer: boolean;
}

export interface RestablecerContrasenaResponse {
  mensaje: string;
  exito: boolean;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.AUTH.LOGIN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Error al iniciar sesión');
      }

      const data: LoginResponse = await response.json();
      return data;
    } catch (error) {
      throw error;
    }
  }

  async logout(): Promise<void> {
    try {
      return Promise.resolve();
    } catch (error) {
      throw error;
    }
  }

  async register(credentials: RegisterCredentials): Promise<RegisterResponse> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.AUTH.REGISTER), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(credentials),
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(errorText || 'Error al registrarse');
      }

      const data: RegisterResponse = await response.json();
      return data;
    } catch (error: any) {
      if (error.message) {
        throw error;
      }
      throw new Error('Error de conexión. Verifica tu conexión a internet.');
    }
  }

  // ✅ NUEVO: Solicitar código de recuperación
  async solicitarCodigoRecuperacion(email: string): Promise<SolicitarCodigoResponse> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.AUTH.SOLICITAR_CODIGO), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo enviar el código');
      }

      return data;
    } catch (error: any) {
      if (error.message) {
        throw error;
      }
      throw new Error('Error de conexión. Verifica tu conexión a internet.');
    }
  }

  // ✅ NUEVO: Verificar código de recuperación
  async verificarCodigoRecuperacion(email: string, codigo: string): Promise<VerificarCodigoResponse> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.AUTH.VERIFICAR_CODIGO), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, codigo }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Código inválido o expirado');
      }

      return data;
    } catch (error: any) {
      if (error.message) {
        throw error;
      }
      throw new Error('Error de conexión. Verifica tu conexión a internet.');
    }
  }

  // ✅ NUEVO: Restablecer contraseña
  async restablecerContrasena(email: string, codigo: string, nuevaContrasena: string): Promise<RestablecerContrasenaResponse> {
    try {
      const response = await fetch(getFullUrl(API_CONFIG.ENDPOINTS.AUTH.RESTABLECER_CONTRASENA), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, codigo, nuevaContrasena }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'No se pudo restablecer la contraseña');
      }

      return data;
    } catch (error: any) {
      if (error.message) {
        throw error;
      }
      throw new Error('Error de conexión. Verifica tu conexión a internet.');
    }
  }
}

export default new AuthService();
