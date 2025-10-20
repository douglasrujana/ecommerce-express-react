/**
 * SECURITY CONFIGURATION
 * 
 * Configuración centralizada de seguridad para la aplicación.
 * Incluye rate limiting, CORS, headers de seguridad, etc.
 */

// ============================================================================
// RATE LIMITING CONFIGURATION
// ============================================================================

export const RATE_LIMIT_CONFIG = {
  // Configuraciones generales
  GENERAL: {
    WINDOW_MS: 15 * 60 * 1000, // 15 minutos
    MAX_REQUESTS_PER_WINDOW: 100,
  },
  
  // Configuraciones por tipo de operación
  OPERATIONS: {
    READ: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 200,
    },
    WRITE: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 50,
    },
    AUTH: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 10,
    },
  },
  
  // Configuraciones por rol
  ROLES: {
    ADMIN: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 200,
    },
    USER: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 100,
    },
    ANONYMOUS: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 20,
    },
  },
  
  // Configuraciones específicas de categorías
  CATEGORIES: {
    PUBLIC_READ: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 200,
    },
    ADMIN_READ: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 100,
    },
    WRITE: {
      WINDOW_MS: 15 * 60 * 1000,
      MAX_REQUESTS: 50,
    },
    UTILITY: {
      WINDOW_MS: 5 * 60 * 1000, // 5 minutos
      MAX_REQUESTS: 20,
    },
  },
} as const;

// ============================================================================
// CORS CONFIGURATION
// ============================================================================

export const CORS_CONFIG = {
  DEVELOPMENT: {
    origin: [
      'http://localhost:3000',
      'http://localhost:5173',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:5173',
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
  },
  
  PRODUCTION: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || [],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  },
} as const;

// ============================================================================
// SECURITY HEADERS CONFIGURATION
// ============================================================================

export const SECURITY_HEADERS = {
  // Headers generales de seguridad
  GENERAL: {
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'camera=(), microphone=(), geolocation=()',
  },
  
  // Headers para rutas administrativas
  ADMIN: {
    'Cache-Control': 'no-store, no-cache, must-revalidate, private',
    'Pragma': 'no-cache',
    'Expires': '0',
  },
  
  // Headers para rutas públicas
  PUBLIC: {
    'Cache-Control': 'public, max-age=300', // 5 minutos
  },
} as const;

// ============================================================================
// AUTHENTICATION CONFIGURATION
// ============================================================================

export const AUTH_CONFIG = {
  // Configuración de tokens
  TOKEN: {
    HEADER_NAME: 'Authorization',
    PREFIX: 'Bearer ',
    MIN_LENGTH: 10,
  },
  
  // Configuración de sesiones
  SESSION: {
    MAX_AGE: 24 * 60 * 60 * 1000, // 24 horas
    SECURE: process.env.NODE_ENV === 'production',
    HTTP_ONLY: true,
    SAME_SITE: 'strict' as const,
  },
  
  // Roles y permisos
  ROLES: {
    ADMIN: 'admin',
    USER: 'user',
    ANONYMOUS: 'anonymous',
  },
  
  // Configuración de desarrollo
  DEVELOPMENT: {
    MOCK_USERS: {
      DEMO_USER: {
        id: 'demo-user-123',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'User',
        role: 'user',
      },
      ADMIN_USER: {
        id: 'admin-user-456',
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin',
      },
    },
    MOCK_TOKENS: {
      DEMO_TOKEN: 'demo-token',
      ADMIN_TOKEN: 'admin-token',
    },
  },
} as const;

// ============================================================================
// VALIDATION CONFIGURATION
// ============================================================================

export const VALIDATION_CONFIG = {
  // Límites de entrada
  LIMITS: {
    MAX_REQUEST_SIZE: '10mb',
    MAX_URL_LENGTH: 2048,
    MAX_HEADER_SIZE: 8192,
  },
  
  // Configuración de Zod
  ZOD: {
    ERROR_MAP: {
      REQUIRED: 'This field is required',
      INVALID_TYPE: 'Invalid data type',
      TOO_SMALL: 'Value is too small',
      TOO_BIG: 'Value is too large',
      INVALID_STRING: 'Invalid string format',
    },
  },
} as const;

// ============================================================================
// AUDIT CONFIGURATION
// ============================================================================

export const AUDIT_CONFIG = {
  // Configuración de logging
  LOGGING: {
    ENABLED: true,
    LEVEL: process.env.LOG_LEVEL || 'info',
    FORMAT: 'json',
  },
  
  // Operaciones a auditar
  OPERATIONS: {
    CATEGORY_CREATE: 'CATEGORY_CREATE',
    CATEGORY_UPDATE: 'CATEGORY_UPDATE',
    CATEGORY_DELETE: 'CATEGORY_DELETE',
    CATEGORY_MOVE: 'CATEGORY_MOVE',
    CATEGORY_REORDER: 'CATEGORY_REORDER',
    AUTH_LOGIN: 'AUTH_LOGIN',
    AUTH_LOGOUT: 'AUTH_LOGOUT',
    AUTH_FAILED: 'AUTH_FAILED',
  },
  
  // Configuración de retención
  RETENTION: {
    DAYS: 90, // Mantener logs por 90 días
    MAX_SIZE: '100MB',
  },
} as const;

// ============================================================================
// ENVIRONMENT-SPECIFIC CONFIGURATION
// ============================================================================

export const getSecurityConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  
  return {
    environment: env,
    isDevelopment: env === 'development',
    isProduction: env === 'production',
    
    // Configuraciones específicas del entorno
    cors: env === 'production' ? CORS_CONFIG.PRODUCTION : CORS_CONFIG.DEVELOPMENT,
    
    // Rate limiting más estricto en producción
    rateLimiting: {
      ...RATE_LIMIT_CONFIG,
      multiplier: env === 'production' ? 0.5 : 1, // Reducir límites en producción
    },
    
    // Autenticación
    auth: {
      ...AUTH_CONFIG,
      mockEnabled: env === 'development',
    },
    
    // Headers de seguridad
    headers: SECURITY_HEADERS,
    
    // Validación
    validation: VALIDATION_CONFIG,
    
    // Auditoría
    audit: {
      ...AUDIT_CONFIG,
      enabled: env === 'production' || process.env.ENABLE_AUDIT === 'true',
    },
  };
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Verificar si una IP está en la lista blanca
 */
export const isWhitelistedIP = (ip: string): boolean => {
  const whitelist = process.env.IP_WHITELIST?.split(',') || [];
  return whitelist.includes(ip) || ip === '127.0.0.1' || ip === '::1';
};

/**
 * Verificar si un dominio está permitido
 */
export const isAllowedOrigin = (origin: string): boolean => {
  const config = getSecurityConfig();
  return config.cors.origin.includes(origin);
};

/**
 * Obtener configuración de rate limiting para un endpoint específico
 */
export const getRateLimitConfig = (endpoint: string, role: string = 'anonymous') => {
  const config = getSecurityConfig();
  
  // Configuración específica por endpoint
  if (endpoint.includes('/categories')) {
    if (endpoint.includes('/admin/')) {
      return config.rateLimiting.CATEGORIES.ADMIN_READ;
    }
    return config.rateLimiting.CATEGORIES.PUBLIC_READ;
  }
  
  // Configuración por rol
  return config.rateLimiting.ROLES[role.toUpperCase() as keyof typeof RATE_LIMIT_CONFIG.ROLES] || 
         config.rateLimiting.ROLES.ANONYMOUS;
};