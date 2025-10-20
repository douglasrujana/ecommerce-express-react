/**
 * AUTH MIDDLEWARE - Middleware de Autenticación Genérico
 * 
 * Middleware desacoplado que funciona con cualquier proveedor de autenticación.
 * Verifica tokens, roles y permisos.
 */

import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service.js';
import { UserRole } from './auth.interface.js';

// ============================================================================
// AUTHENTICATION MIDDLEWARE
// ============================================================================

/**
 * Middleware para verificar autenticación
 */
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Extraer token del header
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({
        success: false,
        error: {
          message: 'No token provided',
          code: 'NO_TOKEN',
        },
      });
      return;
    }

    const token = authHeader.substring(7); // Remover 'Bearer '

    // Verificar token
    const user = await authService.verifyToken(token);

    // Agregar usuario al request
    req.user = user;
    req.token = token;

    next();
  } catch (error) {
    res.status(401).json({
      success: false,
      error: {
        message: 'Invalid or expired token',
        code: 'INVALID_TOKEN',
      },
    });
  }
};

/**
 * Middleware opcional de autenticación (no falla si no hay token)
 */
export const optionalAuthenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      const user = await authService.verifyToken(token);
      req.user = user;
      req.token = token;
    }
  } catch (error) {
    // Ignorar errores en autenticación opcional
  }
  next();
};

// ============================================================================
// ROLE-BASED MIDDLEWARE
// ============================================================================

/**
 * Middleware para verificar rol específico
 */
export const requireRole = (role: UserRole) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        },
      });
      return;
    }

    if (!authService.hasRole(req.user, role)) {
      res.status(403).json({
        success: false,
        error: {
          message: `Role '${role}' required`,
          code: 'INSUFFICIENT_ROLE',
        },
      });
      return;
    }

    next();
  };
};

/**
 * Middleware para verificar que el usuario es admin
 */
export const requireAdmin = requireRole(UserRole.ADMIN);

/**
 * Middleware para verificar que el usuario es moderador o admin
 */
export const requireModerator = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        message: 'Authentication required',
        code: 'AUTH_REQUIRED',
      },
    });
    return;
  }

  if (!authService.isModerator(req.user)) {
    res.status(403).json({
      success: false,
      error: {
        message: 'Moderator or admin role required',
        code: 'INSUFFICIENT_ROLE',
      },
    });
    return;
  }

  next();
};

// ============================================================================
// PERMISSION-BASED MIDDLEWARE
// ============================================================================

/**
 * Middleware para verificar permiso específico
 */
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        },
      });
      return;
    }

    if (!authService.hasPermission(req.user, permission)) {
      res.status(403).json({
        success: false,
        error: {
          message: `Permission '${permission}' required`,
          code: 'INSUFFICIENT_PERMISSION',
        },
      });
      return;
    }

    next();
  };
};

/**
 * Middleware para verificar múltiples permisos (AND)
 */
export const requireAllPermissions = (...permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        },
      });
      return;
    }

    const hasAll = permissions.every(permission =>
      authService.hasPermission(req.user!, permission)
    );

    if (!hasAll) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Insufficient permissions',
          code: 'INSUFFICIENT_PERMISSIONS',
          required: permissions,
        },
      });
      return;
    }

    next();
  };
};

/**
 * Middleware para verificar al menos un permiso (OR)
 */
export const requireAnyPermission = (...permissions: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        },
      });
      return;
    }

    const hasAny = permissions.some(permission =>
      authService.hasPermission(req.user!, permission)
    );

    if (!hasAny) {
      res.status(403).json({
        success: false,
        error: {
          message: 'Insufficient permissions',
          code: 'INSUFFICIENT_PERMISSIONS',
          required: permissions,
        },
      });
      return;
    }

    next();
  };
};

// ============================================================================
// UTILITY MIDDLEWARE
// ============================================================================

/**
 * Middleware para verificar que el usuario es el propietario del recurso
 */
export const requireOwnership = (userIdField: string = 'userId') => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Authentication required',
          code: 'AUTH_REQUIRED',
        },
      });
      return;
    }

    const resourceUserId = req.params[userIdField] || req.body[userIdField];

    // Admin puede acceder a cualquier recurso
    if (authService.isAdmin(req.user)) {
      next();
      return;
    }

    // Verificar ownership
    if (req.user.id !== resourceUserId) {
      res.status(403).json({
        success: false,
        error: {
          message: 'You can only access your own resources',
          code: 'OWNERSHIP_REQUIRED',
        },
      });
      return;
    }

    next();
  };
};
