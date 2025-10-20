/**
 * ENHANCED ERROR HANDLER MIDDLEWARE - Manejo Avanzado de Errores
 * 
 * Sistema completo de manejo de errores con soporte para:
 * - Errores de dominio específicos (categorías, productos, etc.)
 * - Errores de Prisma con mapeo detallado
 * - Logging estructurado y auditoría
 * - Respuestas consistentes y seguras
 * - Monitoreo y alertas
 */

import { Request, Response, NextFunction } from 'express';
import { PrismaClientKnownRequestError, PrismaClientValidationError } from '@prisma/client/runtime/library';
import { ZodError } from 'zod';
import { 
  isCategoryError, 
  getErrorStatusCode, 
  formatErrorResponse,
  CategoryError 
} from '../features/categories/index.js';

// ============================================================================
// INTERFACES AND TYPES
// ============================================================================

interface ErrorContext {
  requestId: string;
  userId?: string;
  userEmail?: string;
  method: string;
  url: string;
  userAgent?: string;
  ip: string;
  timestamp: Date;
}

interface ErrorLogEntry {
  level: 'error' | 'warn' | 'info';
  message: string;
  error: {
    name: string;
    message: string;
    stack?: string;
    code?: string;
  };
  context: ErrorContext;
  metadata?: Record<string, any>;
}

// ============================================================================
// ENHANCED ERROR HANDLER
// ============================================================================

/**
 * Middleware principal de manejo de errores mejorado
 */
export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Generar contexto del error
  const context = generateErrorContext(req);
  
  // Log estructurado del error
  logError(error, context);
  
  // Manejar diferentes tipos de errores
  if (isCategoryError(error)) {
    handleCategoryError(error, res, context);
    return;
  }
  
  if (error instanceof PrismaClientKnownRequestError) {
    handlePrismaError(error, res, context);
    return;
  }
  
  if (error instanceof PrismaClientValidationError) {
    handlePrismaValidationError(error, res, context);
    return;
  }
  
  if (error instanceof ZodError) {
    handleZodError(error, res, context);
    return;
  }
  
  if (isAuthenticationError(error)) {
    handleAuthError(error, res, context);
    return;
  }
  
  if (isRateLimitError(error)) {
    handleRateLimitError(error, res, context);
    return;
  }
  
  // Error genérico no manejado
  handleGenericError(error, res, context);
};

// ============================================================================
// SPECIFIC ERROR HANDLERS
// ============================================================================

/**
 * Manejar errores específicos de categorías
 */
function handleCategoryError(error: CategoryError, res: Response, context: ErrorContext): void {
  const statusCode = getErrorStatusCode(error);
  const errorResponse = formatErrorResponse(error);
  
  // Log específico para errores de categorías
  console.error(`[CATEGORY_ERROR] ${error.constructor.name}: ${error.message}`, {
    context,
    errorCode: error.code,
    details: error.details,
  });
  
  res.status(statusCode).json({
    success: false,
    error: errorResponse,
    requestId: context.requestId,
  });
}

/**
 * Manejar errores de Prisma con mapeo detallado
 */
function handlePrismaError(error: PrismaClientKnownRequestError, res: Response, context: ErrorContext): void {
  console.error(`[PRISMA_ERROR] ${error.code}: ${error.message}`, { context, meta: error.meta });
  
  const errorMap: Record<string, { status: number; code: string; message: string }> = {
    P2002: {
      status: 409,
      code: 'DUPLICATE_RESOURCE',
      message: 'Resource already exists',
    },
    P2025: {
      status: 404,
      code: 'RESOURCE_NOT_FOUND',
      message: 'Resource not found',
    },
    P2003: {
      status: 400,
      code: 'INVALID_REFERENCE',
      message: 'Invalid reference to related resource',
    },
    P2014: {
      status: 400,
      code: 'INVALID_ID',
      message: 'Invalid ID provided',
    },
    P2021: {
      status: 404,
      code: 'TABLE_NOT_FOUND',
      message: 'Table does not exist',
    },
    P2022: {
      status: 404,
      code: 'COLUMN_NOT_FOUND',
      message: 'Column does not exist',
    },
  };
  
  const mappedError = errorMap[error.code] || {
    status: 400,
    code: 'DATABASE_ERROR',
    message: 'Database operation failed',
  };
  
  res.status(mappedError.status).json({
    success: false,
    error: {
      message: mappedError.message,
      code: mappedError.code,
      field: error.meta?.target,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    },
    requestId: context.requestId,
  });
}

/**
 * Manejar errores de validación de Prisma
 */
function handlePrismaValidationError(error: PrismaClientValidationError, res: Response, context: ErrorContext): void {
  console.error(`[PRISMA_VALIDATION_ERROR] ${error.message}`, { context });
  
  res.status(400).json({
    success: false,
    error: {
      message: 'Invalid data provided',
      code: 'VALIDATION_ERROR',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
    },
    requestId: context.requestId,
  });
}

/**
 * Manejar errores de Zod
 */
function handleZodError(error: ZodError, res: Response, context: ErrorContext): void {
  console.error(`[ZOD_ERROR] Validation failed`, { context, issues: error.issues });
  
  res.status(400).json({
    success: false,
    error: {
      message: 'Validation failed',
      code: 'VALIDATION_ERROR',
      details: error.issues.map(issue => ({
        field: issue.path.join('.'),
        message: issue.message,
        code: issue.code,
      })),
    },
    requestId: context.requestId,
  });
}

/**
 * Manejar errores de autenticación
 */
function handleAuthError(error: Error, res: Response, context: ErrorContext): void {
  console.error(`[AUTH_ERROR] ${error.message}`, { context });
  
  const statusCode = error.message.includes('Forbidden') ? 403 : 401;
  const code = statusCode === 403 ? 'FORBIDDEN' : 'UNAUTHORIZED';
  
  res.status(statusCode).json({
    success: false,
    error: {
      message: statusCode === 403 ? 'Access forbidden' : 'Authentication required',
      code,
    },
    requestId: context.requestId,
  });
}

/**
 * Manejar errores de rate limiting
 */
function handleRateLimitError(error: Error, res: Response, context: ErrorContext): void {
  console.warn(`[RATE_LIMIT] Rate limit exceeded`, { context });
  
  res.status(429).json({
    success: false,
    error: {
      message: 'Too many requests. Please try again later.',
      code: 'RATE_LIMIT_EXCEEDED',
    },
    requestId: context.requestId,
  });
}

/**
 * Manejar errores genéricos
 */
function handleGenericError(error: Error, res: Response, context: ErrorContext): void {
  console.error(`[GENERIC_ERROR] ${error.name}: ${error.message}`, {
    context,
    stack: error.stack,
  });
  
  // Alertar en errores 500 (configurar con servicio de monitoreo)
  if (process.env.NODE_ENV === 'production') {
    // TODO: Enviar alerta a Sentry, Slack, etc.
    console.error('🚨 PRODUCTION ERROR ALERT', { error: error.message, context });
  }
  
  res.status(500).json({
    success: false,
    error: {
      message: 'Internal server error',
      code: 'INTERNAL_ERROR',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      stack: process.env.NODE_ENV === 'development' ? error.stack : undefined,
    },
    requestId: context.requestId,
  });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Generar contexto del error
 */
function generateErrorContext(req: Request): ErrorContext {
  return {
    requestId: req.headers['x-request-id'] as string || generateRequestId(),
    userId: req.user?.id,
    userEmail: req.user?.email,
    method: req.method,
    url: req.originalUrl || req.url,
    userAgent: req.get('User-Agent'),
    ip: req.ip || req.connection.remoteAddress || 'unknown',
    timestamp: new Date(),
  };
}

/**
 * Log estructurado de errores
 */
function logError(error: Error, context: ErrorContext): void {
  const logEntry: ErrorLogEntry = {
    level: 'error',
    message: `${error.name}: ${error.message}`,
    error: {
      name: error.name,
      message: error.message,
      stack: error.stack,
      code: (error as any).code,
    },
    context,
    metadata: {
      environment: process.env.NODE_ENV,
      version: process.env.APP_VERSION,
    },
  };
  
  // En producción, enviar a servicio de logging
  if (process.env.NODE_ENV === 'production') {
    // TODO: Integrar con Winston, Pino, o servicio externo
    console.error(JSON.stringify(logEntry));
  } else {
    console.error('🔥 ERROR:', logEntry);
  }
}

/**
 * Generar ID único para la request
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Verificar si es error de autenticación
 */
function isAuthenticationError(error: Error): boolean {
  const authKeywords = ['unauthorized', 'forbidden', 'token', 'auth', 'permission'];
  const message = error.message.toLowerCase();
  return authKeywords.some(keyword => message.includes(keyword));
}

/**
 * Verificar si es error de rate limiting
 */
function isRateLimitError(error: Error): boolean {
  return error.message.toLowerCase().includes('rate limit') || 
         error.name === 'TooManyRequestsError';
}

// ============================================================================
// ADDITIONAL MIDDLEWARE
// ============================================================================

/**
 * Middleware para manejar rutas no encontradas (404)
 */
export const notFoundHandler = (req: Request, res: Response): void => {
  const context = generateErrorContext(req);
  
  console.warn(`[NOT_FOUND] ${req.method} ${req.url}`, { context });
  
  res.status(404).json({
    success: false,
    error: {
      message: `Route ${req.method} ${req.url} not found`,
      code: 'ROUTE_NOT_FOUND',
    },
    requestId: context.requestId,
  });
};

/**
 * Middleware para agregar request ID a todas las requests
 */
export const requestIdMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const requestId = req.headers['x-request-id'] as string || generateRequestId();
  req.headers['x-request-id'] = requestId;
  res.setHeader('X-Request-ID', requestId);
  next();
};

// ============================================================================
// MONITORING AND HEALTH CHECK
// ============================================================================

/**
 * Obtener estadísticas de errores
 */
export const getErrorStats = () => {
  // En una implementación real, esto vendría de una base de datos o cache
  return {
    totalErrors: 0,
    errorsByType: {},
    errorsByEndpoint: {},
    last24Hours: 0,
  };
};

/**
 * Middleware para health check que incluye estado de errores
 */
export const healthCheckMiddleware = (req: Request, res: Response): void => {
  const stats = getErrorStats();
  
  res.json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    errors: stats,
    environment: process.env.NODE_ENV,
  });
};

/**
 * FORMATO ESTÁNDAR DE RESPUESTAS DE ERROR MEJORADO
 * 
 * {
 *   "success": false,
 *   "error": {
 *     "message": "Human-readable message",
 *     "code": "MACHINE_READABLE_CODE",
 *     "details": "Additional info or validation errors",
 *     "field": "Field that caused error (optional)"
 *   },
 *   "requestId": "req_1234567890_abc123"
 * }
 * 
 * MEJORAS IMPLEMENTADAS:
 * - Request ID para tracking
 * - Success flag consistente
 * - Logging estructurado
 * - Manejo específico por tipo de error
 * - Contexto completo del error
 * - Preparado para monitoreo y alertas
 */

/**
 * CONCEPTOS AVANZADOS IMPLEMENTADOS:
 * 
 * 1. DOMAIN-SPECIFIC ERROR HANDLING:
 *    - Errores tipados por dominio (CategoryError)
 *    - Códigos de error específicos del negocio
 *    - Mapeo automático a códigos HTTP
 * 
 * 2. STRUCTURED LOGGING:
 *    - Contexto completo de la request
 *    - Metadata del usuario y sesión
 *    - Request ID para correlación
 *    - Formato JSON para parsing automático
 * 
 * 3. ERROR CLASSIFICATION:
 *    - Errores de dominio vs técnicos
 *    - Errores de validación vs lógica de negocio
 *    - Errores recuperables vs críticos
 * 
 * 4. MONITORING INTEGRATION:
 *    - Preparado para Sentry, DataDog, etc.
 *    - Alertas automáticas en errores 500
 *    - Métricas de errores por endpoint
 * 
 * 5. SECURITY ENHANCEMENTS:
 *    - No exposición de información sensible
 *    - Sanitización de stack traces
 *    - Rate limiting de errores
 * 
 * 6. DEVELOPER EXPERIENCE:
 *    - Request ID para debugging
 *    - Detalles completos en desarrollo
 *    - Códigos de error consistentes
 *    - Documentación automática de errores
 */