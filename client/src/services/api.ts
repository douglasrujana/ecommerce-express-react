/**
 * API CLIENT CONFIGURATION
 * 
 * PROPÓSITO:
 * - Configuración central de Axios para todas las llamadas a la API
 * - Manejo de autenticación con tokens
 * - Interceptors para request/response
 * - Configuración de base URL y headers
 * 
 * CASOS DE USO:
 * - Base para todos los servicios de API
 * - Manejo automático de autenticación
 * - Error handling centralizado
 */

import axios from 'axios';

// Base URL from environment variables - Updated to match server port
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api';

// Create axios instance with default configuration
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000, // 10 seconds timeout
});

/**
 * REQUEST INTERCEPTOR
 * 
 * PROPÓSITO:
 * - Agregar token de autenticación automáticamente
 * - Logging de requests en desarrollo
 * - Modificar headers según sea necesario
 */
api.interceptors.request.use(
  (config) => {
    // Add auth token if available
    const token = localStorage.getItem('auth_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Log requests in development
    if (import.meta.env.DEV) {
      console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`);
    }

    return config;
  },
  (error) => {
    console.error('❌ Request Error:', error);
    return Promise.reject(error);
  }
);

/**
 * RESPONSE INTERCEPTOR
 * 
 * PROPÓSITO:
 * - Manejo centralizado de errores
 * - Logging de responses
 * - Redirección automática en caso de 401
 * - Transformación de datos si es necesario
 */
api.interceptors.response.use(
  (response) => {
    // Log successful responses in development
    if (import.meta.env.DEV) {
      console.log(`✅ API Response: ${response.status} ${response.config.url}`);
    }
    return response;
  },
  (error) => {
    // Log errors
    console.error('❌ API Error:', error.response?.data || error.message);

    // Handle specific error cases
    if (error.response?.status === 401) {
      // Unauthorized - clear token and redirect to login
      localStorage.removeItem('auth_token');
      window.location.href = '/sign-in';
    } else if (error.response?.status === 403) {
      // Forbidden - show error message
      console.error('Access forbidden - insufficient permissions');
    } else if (error.response?.status >= 500) {
      // Server errors
      console.error('Server error - please try again later');
    }

    return Promise.reject(error);
  }
);

/**
 * API ERROR TYPES
 * 
 * Tipos para manejar errores de la API de forma consistente
 */
export interface ApiError {
  message: string;
  code: string;
  details?: any;
}

export interface ApiResponse<T> {
  data: T;
  message?: string;
}

/**
 * HELPER FUNCTIONS
 * 
 * Funciones utilitarias para trabajar con la API
 */
export const isApiError = (error: any): error is { response: { data: ApiError } } => {
  return error?.response?.data?.message && error?.response?.data?.code;
};

export const getErrorMessage = (error: any): string => {
  if (isApiError(error)) {
    return error.response.data.message;
  }
  if (error?.message) {
    return error.message;
  }
  return 'An unexpected error occurred';
};