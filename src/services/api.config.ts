import { API_BASE_URL, GOOGLE_MAPS_API_KEY } from '@env';

export const API_CONFIG = {
  BASE_URL: API_BASE_URL || 'https://petcare-backend-rhgw.onrender.com',
  GOOGLE_MAPS_API_KEY: GOOGLE_MAPS_API_KEY || '',
  GOOGLE_PLACES_BASE_URL: 'https://maps.googleapis.com/maps/api/place',
  GOOGLE_GEOCODING_BASE_URL: 'https://maps.googleapis.com/maps/api/geocode',
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/api/auth/login',
      REGISTER: '/api/auth/registro',
      LOGOUT: '/api/auth/logout',
      // ✅ NUEVO: Endpoints de recuperación de contraseña
      SOLICITAR_CODIGO: '/api/auth/recuperacion/solicitar-codigo',
      VERIFICAR_CODIGO: '/api/auth/recuperacion/verificar-codigo',
      RESTABLECER_CONTRASENA: '/api/auth/recuperacion/restablecer',
    },
    USER: {
      PROFILE: '/api/usuario/perfil',
      UPDATE_PROFILE: '/api/usuario/perfil',
      UPDATE_PHOTO: '/api/usuario/perfil/foto',
      CHANGE_PASSWORD: '/api/usuario/cambiar-contrasena', // ✅ NUEVO
    },
    PETS: {
      LIST: '/api/mascotas',
      CREATE: '/api/mascotas',
      CREATE_WITH_IMAGE: '/api/mascotas/con-imagen',
      GET_BY_ID: (id: number) => `/api/mascotas/${id}`,
      UPDATE: (id: number) => `/api/mascotas/${id}`,
      UPDATE_WITH_IMAGE: (id: number) => `/api/mascotas/${id}/con-imagen`,
      DELETE: (id: number) => `/api/mascotas/${id}`,
    },
    CATALOGS: {
      ESPECIES: '/api/catalogos/especies',
      ESPECIES_ALL: '/api/catalogos/especies/todas',
      RAZAS: '/api/catalogos/razas',
      RAZAS_ALL: '/api/catalogos/razas/todas',
    },
    REMINDERS: {
      LIST: '/api/recordatorios',
      CERCANOS: '/api/recordatorios/cercanos',
      VENCIDOS: '/api/recordatorios/vencidos',
      PENDIENTES: '/api/recordatorios/pendientes',
      COMPLETADOS: '/api/recordatorios/completados',
      DETAIL: (id: number) => `/api/recordatorios/${id}`,
      CREATE: '/api/recordatorios',
      UPDATE: (id: number) => `/api/recordatorios/${id}`,
      COMPLETAR: (id: number) => `/api/recordatorios/${id}/completar`,
      DELETE: (id: number) => `/api/recordatorios/${id}`,
      CREAR_SIGUIENTE: (id: number) => `/api/recordatorios/${id}/crear-siguiente`,
      SINCRONIZAR: '/api/recordatorios/sincronizar-notificaciones',
    },
    PLANS: {
      LIST: '/api/planes',
      GET_BY_ID: (id: number) => `/api/planes/${id}`,
      BY_PET: (idMascota: number) => `/api/planes/mascota/${idMascota}`,
      CREATE: '/api/planes',
      UPDATE: (id: number) => `/api/planes/${id}`,
      DELETE: (id: number) => `/api/planes/${id}`,
      SEARCH: '/api/planes/buscar',
      REMINDERS: (idPlan: number) => `/api/planes/${idPlan}/recordatorios`,
      CREATE_REMINDER: '/api/planes/recordatorios',
      UPDATE_REMINDER: (id: number) => `/api/planes/recordatorios/${id}`,
      DELETE_REMINDER: (id: number) => `/api/planes/recordatorios/${id}`,
      COMPLETE_REMINDER: (id: number) => `/api/planes/recordatorios/${id}/completar`,
      CREAR_SIGUIENTE_REMINDER: (id: number) => `/api/planes/recordatorios/${id}/crear-siguiente`,
      REMINDERS_PENDIENTES: '/api/planes/recordatorios/pendientes',
      REMINDERS_CERCANOS: '/api/planes/recordatorios/cercanos',
      REMINDERS_VENCIDOS: '/api/planes/recordatorios/vencidos',
      REMINDERS_COMPLETADOS: '/api/planes/recordatorios/completados',
      NEARBY_REMINDERS: '/api/planes/recordatorios/cercanos',
    },
    CHAT: {
      PUBLICO: '/api/chat/publico',
      PRIVADO: '/api/chat/privado',
      CONVERSACIONES: '/api/chat/conversaciones',
      CONVERSACION_BY_ID: (id: number) => `/api/chat/conversaciones/${id}`,
      ELIMINAR_CONVERSACION: (id: number) => `/api/chat/conversaciones/${id}`,
    },
  },
  TIMEOUT: 10000,
  GUEST_LIMITS: {
    MAX_CHATS: 3,
  },
};

export const getFullUrl = (endpoint: string): string => {
  return `${API_CONFIG.BASE_URL}${endpoint}`;
};
