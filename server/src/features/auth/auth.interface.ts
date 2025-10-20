/**
 * AUTH INTERFACE - Contrato de Autenticación Desacoplado
 * 
 * Define el contrato que cualquier proveedor de autenticación debe cumplir.
 * Permite cambiar entre JWT, Clerk, Auth0, etc. sin modificar el código de negocio.
 */

import { Request } from 'express';

// ============================================================================
// TYPES & ENUMS
// ============================================================================

export enum UserRole {
  USER = 'user',
  ADMIN = 'admin',
  MODERATOR = 'moderator',
}

export interface UserClaims {
  id: string;
  email: string;
  role: UserRole;
  permissions?: string[];
  metadata?: Record<string, any>;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface RegisterData {
  email: string;
  password: string;
  name?: string;
  role?: UserRole;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface AuthUser {
  id: string;
  email: string;
  name?: string;
  role: UserRole;
  permissions?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// ============================================================================
// AUTH PROVIDER INTERFACE
// ============================================================================

/**
 * Interfaz que debe implementar cualquier proveedor de autenticación
 */
export interface IAuthProvider {
  /**
   * Registrar nuevo usuario
   */
  register(data: RegisterData): Promise<{ user: AuthUser; tokens: AuthTokens }>;

  /**
   * Iniciar sesión
   */
  login(data: LoginData): Promise<{ user: AuthUser; tokens: AuthTokens }>;

  /**
   * Refrescar token de acceso
   */
  refreshToken(refreshToken: string): Promise<AuthTokens>;

  /**
   * Verificar y decodificar token
   */
  verifyToken(token: string): Promise<UserClaims>;

  /**
   * Revocar token (logout)
   */
  revokeToken(token: string): Promise<void>;

  /**
   * Obtener usuario por ID
   */
  getUserById(id: string): Promise<AuthUser | null>;

  /**
   * Verificar si el usuario tiene un rol específico
   */
  hasRole(user: UserClaims, role: UserRole): boolean;

  /**
   * Verificar si el usuario tiene un permiso específico
   */
  hasPermission(user: UserClaims, permission: string): boolean;
}

// ============================================================================
// REQUEST EXTENSION
// ============================================================================

declare global {
  namespace Express {
    interface Request {
      user?: UserClaims;
      token?: string;
    }
  }
}
