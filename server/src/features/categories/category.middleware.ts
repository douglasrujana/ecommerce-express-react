/**
 * CATEGORY-SPECIFIC MIDDLEWARE
 * 
 * Middleware especializado para operaciones de categorías.
 * Incluye autenticación, autorización y rate limiting específicos.
 */

import { Request, Response, NextFunction } from 'express';
import { authMiddleware, adminOnly, authUtils } from '../../middlewares/auth.middleware.js';

// ============================================================================
// RATE LIMITING
// ============================================================================

import {
  slidingWindowRateLimit,
  userRateLimit,
  roleBasedRateLimit,
  tokenBucketRateLimit,
} from '../../middlewares/rate-limit.middleware.js';

// ============================================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================================

/**
 * Middleware de autenticación para rutas administrativas de categorías
 */
export const requireCategoryAdmin = [
  authMiddleware,
  adminOnly,
  (req: Request, res: Response, next: NextFunction): void => {
    // Log de auditoría para operaciones administrativas
    console.log(`[CATEGORY_ADMIN] ${req.method} ${req.path} - User: ${req.user?.email} (${req.user?.id})`);
    next();
  },
];

/**
 * Middleware de autenticación opcional para rutas públicas
 */
export const optionalCategoryAuth = [
  (req: Request, res: Response, next: NextFunction): void => {
    // Intentar autenticar pero no fallar si no hay token
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      // Autenticación simple para desarrollo
      if (token === 'demo-token' || token.startsWith('pk_test_')) {
        req.user = {
          id: 'demo-user-123',
          email: 'demo@example.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'user',
        };
      } else if (token === 'admin-token') {
        req.user = {
          id: 'admin-user-456',
          email: 'admin@example.com',
          firstName: 'Admin',
          lastName: 'User',
          role: 'admin',
        };
      }
    }
    
    next();
  },
];

// ============================================================================
// AUTHORIZATION HELPERS
// ============================================================================

/**
 * Verificar si el usuario puede modificar una categoría específica
 */
export const canModifyCategory = (req: Request, categoryId?: string): boolean => {
  if (!req.user) return false;
  
  // Los admins pueden modificar cualquier categoría
  if (authUtils.isAdmin(req)) return true;
  
  // Aquí se pueden agregar reglas específicas de negocio
  // Por ejemplo, usuarios pueden modificar solo sus propias categorías
  // return req.user.id === category.createdBy;
  
  return false;
};

/**
 * Verificar si el usuario puede ver categorías inactivas
 */
export const canViewInactiveCategories = (req: Request): boolean => {
  return authUtils.isAdmin(req);
};

/**
 * Middleware para verificar permisos de modificación de categoría
 */
export const requireCategoryModifyPermission = (req: Request, res: Response, next: NextFunction): void => {
  const categoryId = req.params.id;
  
  if (!canModifyCategory(req, categoryId)) {
    res.status(403).json({
      success: false,
      error: {
        message: 'Insufficient permissions to modify this category',
        code: 'CATEGORY_MODIFY_FORBIDDEN',
      },
    });
    return;
  }
  
  next();
};

// ============================================================================
// ADVANCED RATE LIMITING CONFIGURATIONS
// ============================================================================

/**
 * Rate limiting para operaciones de lectura (sliding window)
 */
export const categoryReadRateLimit = slidingWindowRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 200,
  message: 'Too many category read requests. Please try again later.',
});

/**
 * Rate limiting para operaciones de escritura (por usuario)
 */
export const categoryWriteRateLimit = userRateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  maxRequests: 50,
  message: 'Too many category write operations. Please try again later.',
});

/**
 * Rate limiting diferenciado por rol para operaciones administrativas
 */
export const categoryAdminRateLimit = roleBasedRateLimit({
  admin: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 100,
    message: 'Admin rate limit exceeded for category operations.',
  },
  user: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 20,
    message: 'User rate limit exceeded for category operations.',
  },
  anonymous: {
    windowMs: 15 * 60 * 1000,
    maxRequests: 5,
    message: 'Anonymous rate limit exceeded. Please authenticate for higher limits.',
  },
});

/**
 * Rate limiting para generación de slugs (token bucket para permitir ráfagas)
 */
export const slugGenerationRateLimit = tokenBucketRateLimit(
  10,  // 10 tokens máximo
  2,   // 2 tokens por período
  30000 // cada 30 segundos
);

// ============================================================================
// MIDDLEWARE COMBINATIONS
// ============================================================================

/**
 * Middleware completo para endpoints públicos de categorías
 */
export const publicCategoryMiddleware = [
  categoryReadRateLimit,
  optionalCategoryAuth,
];

/**
 * Middleware completo para endpoints administrativos de categorías
 */
export const adminCategoryMiddleware = [
  categoryAdminRateLimit,
  ...requireCategoryAdmin,
];

/**
 * Middleware para operaciones de escritura de categorías
 */
export const writeCategoryMiddleware = [
  categoryWriteRateLimit,
  ...requireCategoryAdmin,
  requireCategoryModifyPermission,
];

/**
 * Middleware para operaciones de utilidad (slug generation, etc.)
 */
export const utilityCategoryMiddleware = [
  slugGenerationRateLimit,
  ...requireCategoryAdmin,
];

// ============================================================================
// AUDIT LOGGING
// ============================================================================

/**
 * Middleware de auditoría para operaciones críticas
 */
export const auditCategoryOperation = (operation: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    const startTime = Date.now();
    
    // Log de inicio de operación
    console.log(`[CATEGORY_AUDIT] START ${operation} - User: ${req.user?.email || 'anonymous'} - IP: ${req.ip}`);
    
    // Interceptar respuesta para log de finalización
    const originalSend = res.send;
    res.send = function(data) {
      const duration = Date.now() - startTime;
      const success = res.statusCode < 400;
      
      console.log(`[CATEGORY_AUDIT] END ${operation} - Status: ${res.statusCode} - Duration: ${duration}ms - Success: ${success}`);
      
      // Si es una operación de modificación exitosa, log adicional
      if (success && ['CREATE', 'UPDATE', 'DELETE', 'MOVE'].includes(operation)) {
        console.log(`[CATEGORY_AUDIT] ${operation} completed successfully by ${req.user?.email} (${req.user?.id})`);
      }
      
      return originalSend.call(this, data);
    };
    
    next();
  };
};

// ============================================================================
// SECURITY HEADERS
// ============================================================================

/**
 * Headers de seguridad específicos para categorías
 */
export const categorySecurityHeaders = (req: Request, res: Response, next: NextFunction): void => {
  // Prevenir caching de datos sensibles en rutas admin
  if (req.path.includes('/admin/')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  
  // Headers de seguridad generales
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  next();
};

// ============================================================================
// VALIDATION HELPERS
// ============================================================================

/**
 * Validar que el usuario puede acceder a categorías inactivas
 */
export const validateInactiveAccess = (req: Request, res: Response, next: NextFunction): void => {
  const includeInactive = req.query.includeInactive === 'true';
  
  if (includeInactive && !canViewInactiveCategories(req)) {
    res.status(403).json({
      success: false,
      error: {
        message: 'Insufficient permissions to view inactive categories',
        code: 'INACTIVE_ACCESS_FORBIDDEN',
      },
    });
    return;
  }
  
  next();
};

/**
 * Middleware para limpiar query parameters según permisos
 */
export const sanitizeQueryParams = (req: Request, res: Response, next: NextFunction): void => {
  // Si no es admin, forzar solo categorías activas
  if (!authUtils.isAdmin(req)) {
    req.query.isActive = 'true';
    delete req.query.includeInactive;
  }
  
  next();
};