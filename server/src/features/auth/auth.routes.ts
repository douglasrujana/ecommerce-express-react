/**
 * AUTH ROUTES - Rutas de Autenticación
 * 
 * Endpoints para registro, login, refresh, logout, etc.
 */

import { Router } from 'express';
import { authController } from './auth.controller.js';
import { authenticate } from './auth.middleware.js';
import { validateRequest } from '../../middlewares/validate.middleware.js';
import { z } from 'zod';

const router = Router();

// ============================================================================
// VALIDATION SCHEMAS
// ============================================================================

const registerSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  name: z.string().optional(),
  role: z.enum(['user', 'admin', 'moderator']).optional(),
});

const loginSchema = z.object({
  email: z.string().email('Invalid email format'),
  password: z.string().min(1, 'Password is required'),
});

const refreshTokenSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

// ============================================================================
// PUBLIC ROUTES
// ============================================================================

/**
 * POST /api/auth/register
 * Registrar nuevo usuario
 */
router.post(
  '/register',
  validateRequest({ body: registerSchema }),
  authController.register.bind(authController)
);

/**
 * POST /api/auth/login
 * Iniciar sesión
 */
router.post(
  '/login',
  validateRequest({ body: loginSchema }),
  authController.login.bind(authController)
);

/**
 * POST /api/auth/refresh
 * Refrescar token de acceso
 */
router.post(
  '/refresh',
  validateRequest({ body: refreshTokenSchema }),
  authController.refreshToken.bind(authController)
);

/**
 * GET /api/auth/verify
 * Verificar token
 */
router.get(
  '/verify',
  authController.verifyToken.bind(authController)
);

// ============================================================================
// PROTECTED ROUTES
// ============================================================================

/**
 * POST /api/auth/logout
 * Cerrar sesión (requiere autenticación)
 */
router.post(
  '/logout',
  authenticate,
  authController.logout.bind(authController)
);

/**
 * GET /api/auth/me
 * Obtener usuario actual (requiere autenticación)
 */
router.get(
  '/me',
  authenticate,
  authController.getCurrentUser.bind(authController)
);

// ============================================================================
// EXPORT
// ============================================================================

export default router;
