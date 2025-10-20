/**
 * AUTH CONTROLLER - Controlador de Autenticación
 * 
 * Maneja las peticiones HTTP de autenticación.
 */

import { Request, Response } from 'express';
import { authService } from './auth.service.js';
import { RegisterData, LoginData, UserRole } from './auth.interface.js';

// ============================================================================
// AUTH CONTROLLER
// ============================================================================

export class AuthController {
  /**
   * POST /api/auth/register
   * Registrar nuevo usuario
   */
  async register(req: Request, res: Response): Promise<void> {
    try {
      const data: RegisterData = req.body;

      const result = await authService.register(data);

      res.status(201).json({
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
      });
    } catch (error: any) {
      const message = error instanceof Error ? error.message : 'Registration failed';
      const code = error.code || 'REGISTRATION_FAILED';
      const statusCode = code === 'EMAIL_EXISTS' ? 409 : 400;
      
      res.status(statusCode).json({
        success: false,
        error: {
          message,
          code,
        },
      });
    }
  }

  /**
   * POST /api/auth/login
   * Iniciar sesión
   */
  async login(req: Request, res: Response): Promise<void> {
    try {
      const data: LoginData = req.body;

      const result = await authService.login(data);

      res.status(200).json({
        success: true,
        data: {
          user: result.user,
          tokens: result.tokens,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Login failed';
      
      res.status(401).json({
        success: false,
        error: {
          message,
          code: 'LOGIN_FAILED',
        },
      });
    }
  }

  /**
   * POST /api/auth/refresh
   * Refrescar token de acceso
   */
  async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          success: false,
          error: {
            message: 'Refresh token is required',
            code: 'MISSING_REFRESH_TOKEN',
          },
        });
        return;
      }

      const tokens = await authService.refreshToken(refreshToken);

      res.status(200).json({
        success: true,
        data: { tokens },
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        error: {
          message: 'Invalid refresh token',
          code: 'INVALID_REFRESH_TOKEN',
        },
      });
    }
  }

  /**
   * POST /api/auth/logout
   * Cerrar sesión
   */
  async logout(req: Request, res: Response): Promise<void> {
    try {
      const token = req.token;

      if (token) {
        await authService.logout(token);
      }

      res.status(200).json({
        success: true,
        message: 'Logged out successfully',
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          message: 'Logout failed',
          code: 'LOGOUT_FAILED',
        },
      });
    }
  }

  /**
   * GET /api/auth/me
   * Obtener usuario actual
   */
  async getCurrentUser(req: Request, res: Response): Promise<void> {
    try {
      if (!req.user) {
        res.status(401).json({
          success: false,
          error: {
            message: 'Not authenticated',
            code: 'NOT_AUTHENTICATED',
          },
        });
        return;
      }

      const user = await authService.getUserById(req.user.id);

      if (!user) {
        res.status(404).json({
          success: false,
          error: {
            message: 'User not found',
            code: 'USER_NOT_FOUND',
          },
        });
        return;
      }

      res.status(200).json({
        success: true,
        data: { user },
      });
    } catch (error) {
      res.status(500).json({
        success: false,
        error: {
          message: 'Failed to get user',
          code: 'GET_USER_FAILED',
        },
      });
    }
  }

  /**
   * GET /api/auth/verify
   * Verificar token
   */
  async verifyToken(req: Request, res: Response): Promise<void> {
    try {
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        res.status(400).json({
          success: false,
          error: {
            message: 'No token provided',
            code: 'NO_TOKEN',
          },
        });
        return;
      }

      const token = authHeader.substring(7);
      const claims = await authService.verifyToken(token);

      res.status(200).json({
        success: true,
        data: { 
          valid: true,
          claims,
        },
      });
    } catch (error) {
      res.status(401).json({
        success: false,
        data: {
          valid: false,
        },
        error: {
          message: 'Invalid token',
          code: 'INVALID_TOKEN',
        },
      });
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const authController = new AuthController();
