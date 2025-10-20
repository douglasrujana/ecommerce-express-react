/**
 * CATEGORY-SPECIFIC ERROR HANDLER
 * 
 * Middleware especializado para manejar errores específicos de categorías.
 * Se ejecuta antes del error handler global para casos específicos.
 */

import { Request, Response, NextFunction } from 'express';
import {
  isCategoryError,
  CategoryError,
  CategoryErrorCode,
  getErrorStatusCode,
  formatErrorResponse,
} from './index.js';

// ============================================================================
// CATEGORY ERROR HANDLER MIDDLEWARE
// ============================================================================

/**
 * Middleware específico para errores de categorías
 * Se ejecuta antes del error handler global
 */
export const categoryErrorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Solo manejar errores de categorías, pasar otros al handler global
  if (!isCategoryError(error)) {
    return next(error);
  }

  const categoryError = error as CategoryError;
  const statusCode = getErrorStatusCode(categoryError);
  const errorResponse = formatErrorResponse(categoryError);

  // Log específico para categorías con contexto adicional
  logCategoryError(categoryError, req);

  // Respuesta específica para errores de categorías
  res.status(statusCode).json({
    success: false,
    error: {
      ...errorResponse,
      domain: 'categories',
      timestamp: new Date().toISOString(),
    },
    requestId: req.headers['x-request-id'] || generateRequestId(),
    context: {
      operation: extractOperationFromPath(req.path),
      categoryId: req.params.id || null,
      userId: req.user?.id || null,
    },
  });
};

// ============================================================================
// CATEGORY ERROR RECOVERY
// ============================================================================

/**
 * Middleware para intentar recuperación automática de errores
 */
export const categoryErrorRecovery = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!isCategoryError(error)) {
    return next(error);
  }

  const categoryError = error as CategoryError;

  // Intentar recuperación según el tipo de error
  switch (categoryError.code) {
    case CategoryErrorCode.CATEGORY_SLUG_EXISTS:
      // Sugerir slug alternativo
      handleSlugConflictRecovery(categoryError, req, res);
      return;

    case CategoryErrorCode.CATEGORY_NAME_EXISTS:
      // Sugerir nombre alternativo
      handleNameConflictRecovery(categoryError, req, res);
      return;

    case CategoryErrorCode.CIRCULAR_REFERENCE:
      // Sugerir padres alternativos
      handleCircularReferenceRecovery(categoryError, req, res);
      return;

    default:
      // No hay recuperación automática, pasar al handler normal
      return categoryErrorHandler(error, req, res, next);
  }
};

// ============================================================================
// RECOVERY HANDLERS
// ============================================================================

/**
 * Manejar conflictos de slug con sugerencias
 */
function handleSlugConflictRecovery(
  error: CategoryError,
  req: Request,
  res: Response
): void {
  const originalName = req.body.name;
  const suggestions = generateSlugSuggestions(originalName);

  res.status(409).json({
    success: false,
    error: {
      message: 'Category slug already exists',
      code: 'CATEGORY_SLUG_EXISTS',
      recovery: {
        type: 'slug_suggestions',
        suggestions,
        message: 'Try one of these alternative slugs',
      },
    },
    requestId: req.headers['x-request-id'] || generateRequestId(),
  });
}

/**
 * Manejar conflictos de nombre con sugerencias
 */
function handleNameConflictRecovery(
  error: CategoryError,
  req: Request,
  res: Response
): void {
  const originalName = req.body.name;
  const suggestions = generateNameSuggestions(originalName);

  res.status(409).json({
    success: false,
    error: {
      message: 'Category name already exists',
      code: 'CATEGORY_NAME_EXISTS',
      recovery: {
        type: 'name_suggestions',
        suggestions,
        message: 'Try one of these alternative names',
      },
    },
    requestId: req.headers['x-request-id'] || generateRequestId(),
  });
}

/**
 * Manejar referencias circulares con sugerencias
 */
function handleCircularReferenceRecovery(
  error: CategoryError,
  req: Request,
  res: Response
): void {
  res.status(400).json({
    success: false,
    error: {
      message: 'Circular reference detected',
      code: 'CIRCULAR_REFERENCE',
      recovery: {
        type: 'parent_suggestions',
        message: 'Choose a different parent category or move to root level',
        suggestions: [
          { id: null, name: 'Root Level', description: 'Move to top level' },
        ],
      },
    },
    requestId: req.headers['x-request-id'] || generateRequestId(),
  });
}

// ============================================================================
// ERROR ANALYTICS
// ============================================================================

/**
 * Middleware para recopilar analytics de errores de categorías
 */
export const categoryErrorAnalytics = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (isCategoryError(error)) {
    const categoryError = error as CategoryError;
    
    // Recopilar métricas (en producción enviar a servicio de analytics)
    const metrics = {
      errorCode: categoryError.code,
      operation: extractOperationFromPath(req.path),
      userId: req.user?.id,
      timestamp: new Date(),
      userAgent: req.get('User-Agent'),
      ip: req.ip,
    };

    // En desarrollo, solo log
    if (process.env.NODE_ENV === 'development') {
      console.log('📊 Category Error Analytics:', metrics);
    }

    // TODO: En producción, enviar a servicio de analytics
    // analytics.track('category_error', metrics);
  }

  next(error);
};

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Log específico para errores de categorías
 */
function logCategoryError(error: CategoryError, req: Request): void {
  const logData = {
    timestamp: new Date().toISOString(),
    level: 'error',
    domain: 'categories',
    error: {
      code: error.code,
      message: error.message,
      details: error.details,
    },
    request: {
      method: req.method,
      path: req.path,
      params: req.params,
      body: sanitizeRequestBody(req.body),
      user: req.user ? {
        id: req.user.id,
        email: req.user.email,
        role: req.user.role,
      } : null,
    },
  };

  console.error('[CATEGORY_ERROR]', JSON.stringify(logData, null, 2));
}

/**
 * Extraer operación del path de la request
 */
function extractOperationFromPath(path: string): string {
  if (path.includes('/hierarchy')) return 'HIERARCHY';
  if (path.includes('/move')) return 'MOVE';
  if (path.includes('/reorder')) return 'REORDER';
  if (path.includes('/stats')) return 'STATS';
  if (path.includes('/validate')) return 'VALIDATE';
  if (path.includes('/generate-slug')) return 'GENERATE_SLUG';
  
  // Operaciones CRUD básicas
  if (path.match(/\/\w+$/)) return 'GET';
  if (path === '/') return 'LIST';
  
  return 'UNKNOWN';
}

/**
 * Generar sugerencias de slug
 */
function generateSlugSuggestions(name: string): string[] {
  const baseSlug = name.toLowerCase().replace(/[^a-z0-9]/g, '-');
  return [
    `${baseSlug}-new`,
    `${baseSlug}-v2`,
    `${baseSlug}-${Date.now().toString().slice(-4)}`,
    `new-${baseSlug}`,
    `${baseSlug}-category`,
  ];
}

/**
 * Generar sugerencias de nombre
 */
function generateNameSuggestions(name: string): string[] {
  return [
    `${name} (New)`,
    `${name} v2`,
    `New ${name}`,
    `${name} Category`,
    `${name} - Updated`,
  ];
}

/**
 * Sanitizar body de la request para logging
 */
function sanitizeRequestBody(body: any): any {
  if (!body || typeof body !== 'object') return body;
  
  const sanitized = { ...body };
  
  // Remover campos sensibles si los hubiera
  delete sanitized.password;
  delete sanitized.token;
  delete sanitized.secret;
  
  return sanitized;
}

/**
 * Generar ID de request
 */
function generateRequestId(): string {
  return `req_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

// ============================================================================
// ERROR PREVENTION
// ============================================================================

/**
 * Middleware para prevenir errores comunes de categorías
 */
export const categoryErrorPrevention = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  // Validaciones preventivas específicas de categorías
  
  // Prevenir nombres muy largos antes de que lleguen al servicio
  if (req.body.name && req.body.name.length > 100) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Category name is too long',
        code: 'NAME_TOO_LONG',
        maxLength: 100,
        currentLength: req.body.name.length,
      },
    });
  }

  // Prevenir slugs inválidos
  if (req.body.slug && !/^[a-z0-9-]+$/.test(req.body.slug)) {
    return res.status(400).json({
      success: false,
      error: {
        message: 'Invalid slug format',
        code: 'INVALID_SLUG_FORMAT',
        pattern: '^[a-z0-9-]+$',
        provided: req.body.slug,
      },
    });
  }

  next();
};

// ============================================================================
// MIDDLEWARE COMBINATIONS
// ============================================================================

/**
 * Stack completo de middleware de errores para categorías
 */
export const categoryErrorMiddlewareStack = [
  categoryErrorPrevention,
  categoryErrorAnalytics,
  categoryErrorRecovery,
  categoryErrorHandler,
];