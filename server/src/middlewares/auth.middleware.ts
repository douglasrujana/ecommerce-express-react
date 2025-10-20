/**
 * AUTHENTICATION MIDDLEWARE - Middleware de Autenticación
 * 
 * PROPÓSITO:
 * - Validar tokens de autenticación en rutas protegidas
 * - Extraer información del usuario del token
 * - Manejo de errores de autenticación
 * - Integración con Clerk (futuro)
 * 
 * PATRONES IMPLEMENTADOS:
 * - Middleware Pattern: Intercepta requests antes de llegar al controlador
 * - Strategy Pattern: Diferentes estrategias de autenticación
 * - Decorator Pattern: Añade funcionalidad de auth a rutas
 */

import express from 'express';

type Request = express.Request;
type Response = express.Response;
type NextFunction = express.NextFunction;

/**
 * USER INTERFACE
 * 
 * Estructura del usuario autenticado
 */
interface AuthenticatedUser {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

/**
 * EXTEND EXPRESS REQUEST
 * 
 * Añade propiedades de usuario al objeto Request
 */
declare global {
  namespace Express {
    interface Request {
      user?: AuthenticatedUser;
    }
  }
}

/**
 * AUTHENTICATION MIDDLEWARE
 * 
 * ALGORITHM: Token Validation
 * Complexity: O(1) for token validation
 * 
 * FLOW:
 * 1. Extract token from Authorization header
 * 2. Validate token format and signature
 * 3. Extract user information from token
 * 4. Attach user to request object
 * 5. Continue to next middleware/controller
 */
export const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<Response | void> => {
  try {
    // EXTRACT TOKEN: Get token from Authorization header
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      // FOR DEMO: Allow requests without auth for development
      if (process.env.NODE_ENV === 'development') {
        // Mock user for development
        req.user = {
          id: 'demo-user-123',
          email: 'demo@example.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'user'
        };
        return next();
      }
      
      return res.status(401).json({
        error: {
          message: 'Authorization token required',
          code: 'MISSING_TOKEN'
        }
      });
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    // TOKEN VALIDATION: Validate token format
    if (!token || token.length < 10) {
      return res.status(401).json({
        error: {
          message: 'Invalid token format',
          code: 'INVALID_TOKEN'
        }
      });
    }

    // TODO: CLERK INTEGRATION
    // const clerkUser = await clerkClient.verifyToken(token);
    
    // MOCK VALIDATION: For development purposes
    if (token === 'demo-token' || token.startsWith('pk_test_')) {
      req.user = {
        id: 'demo-user-123',
        email: 'demo@example.com',
        firstName: 'Demo',
        lastName: 'User',
        role: 'user'
      };
      return next();
    }

    // ADMIN TOKEN: For admin operations
    if (token === 'admin-token') {
      req.user = {
        id: 'admin-user-456',
        email: 'admin@example.com',
        firstName: 'Admin',
        lastName: 'User',
        role: 'admin'
      };
      return next();
    }

    // INVALID TOKEN: Token not recognized
    return res.status(401).json({
      error: {
        message: 'Invalid or expired token',
        code: 'INVALID_TOKEN'
      }
    });

  } catch (error) {
    console.error('❌ Authentication error:', error);
    
    return res.status(500).json({
      error: {
        message: 'Authentication service error',
        code: 'AUTH_SERVICE_ERROR'
      }
    });
  }
};

/**
 * OPTIONAL AUTH MIDDLEWARE
 * 
 * Similar to authMiddleware but doesn't require authentication
 * Useful for endpoints that work with or without auth
 */
export const optionalAuthMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      
      // Try to authenticate, but don't fail if invalid
      if (token === 'demo-token' || token.startsWith('pk_test_')) {
        req.user = {
          id: 'demo-user-123',
          email: 'demo@example.com',
          firstName: 'Demo',
          lastName: 'User',
          role: 'user'
        };
      }
    }
    
    // Continue regardless of auth status
    next();
    
  } catch (error) {
    // Log error but continue without auth
    console.error('⚠️ Optional auth error:', error);
    next();
  }
};

/**
 * ROLE-BASED ACCESS CONTROL
 * 
 * Middleware factory for role-based authorization
 */
export const requireRole = (requiredRole: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      return res.status(401).json({
        error: {
          message: 'Authentication required',
          code: 'AUTHENTICATION_REQUIRED'
        }
      });
    }

    if (req.user.role !== requiredRole && req.user.role !== 'admin') {
      return res.status(403).json({
        error: {
          message: `Access denied. Required role: ${requiredRole}`,
          code: 'INSUFFICIENT_PERMISSIONS'
        }
      });
    }

    next();
  };
};

/**
 * ADMIN ONLY MIDDLEWARE
 * 
 * Shorthand for admin-only routes
 */
export const adminOnly = requireRole('admin');

/**
 * AUTHENTICATION UTILITIES
 * 
 * Helper functions for authentication
 */
export const authUtils = {
  /**
   * Check if user is authenticated
   */
  isAuthenticated: (req: Request): boolean => {
    return !!req.user;
  },

  /**
   * Check if user has specific role
   */
  hasRole: (req: Request, role: string): boolean => {
    return req.user?.role === role || req.user?.role === 'admin';
  },

  /**
   * Get user ID safely
   */
  getUserId: (req: Request): string | null => {
    return req.user?.id || null;
  },

  /**
   * Check if user is admin
   */
  isAdmin: (req: Request): boolean => {
    return req.user?.role === 'admin';
  }
};

/**
 * FUTURE CLERK INTEGRATION
 * 
 * When ready to integrate with Clerk:
 * 
 * 1. Install Clerk SDK:
 *    npm install @clerk/clerk-sdk-node
 * 
 * 2. Initialize Clerk:
 *    import { ClerkExpressWithAuth } from '@clerk/clerk-sdk-node';
 * 
 * 3. Replace mock validation with:
 *    const clerkUser = await clerkClient.verifyToken(token);
 * 
 * 4. Map Clerk user to our user interface:
 *    req.user = {
 *      id: clerkUser.id,
 *      email: clerkUser.emailAddresses[0]?.emailAddress,
 *      firstName: clerkUser.firstName,
 *      lastName: clerkUser.lastName,
 *      role: clerkUser.publicMetadata?.role || 'user'
 *    };
 */