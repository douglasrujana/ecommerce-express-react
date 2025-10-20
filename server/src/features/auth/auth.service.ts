/**
 * AUTH SERVICE - Servicio de Autenticación Desacoplado
 * 
 * Capa de servicio que usa el proveedor de autenticación configurado.
 * Permite cambiar entre JWT, Clerk, etc. sin modificar el código de negocio.
 */

import { 
  IAuthProvider, 
  RegisterData, 
  LoginData, 
  AuthUser, 
  AuthTokens,
  UserClaims,
  UserRole
} from './auth.interface.js';
import { jwtAuthProvider } from './providers/jwt.provider.js';

// ============================================================================
// AUTH SERVICE
// ============================================================================

export class AuthService {
  private provider: IAuthProvider;

  constructor(provider: IAuthProvider) {
    this.provider = provider;
  }

  /**
   * Cambiar proveedor de autenticación en runtime
   */
  setProvider(provider: IAuthProvider): void {
    this.provider = provider;
  }

  /**
   * Registrar nuevo usuario
   */
  async register(data: RegisterData): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    return this.provider.register(data);
  }

  /**
   * Iniciar sesión
   */
  async login(data: LoginData): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    return this.provider.login(data);
  }

  /**
   * Refrescar token
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    return this.provider.refreshToken(refreshToken);
  }

  /**
   * Verificar token
   */
  async verifyToken(token: string): Promise<UserClaims> {
    return this.provider.verifyToken(token);
  }

  /**
   * Cerrar sesión
   */
  async logout(token: string): Promise<void> {
    return this.provider.revokeToken(token);
  }

  /**
   * Obtener usuario por ID
   */
  async getUserById(id: string): Promise<AuthUser | null> {
    return this.provider.getUserById(id);
  }

  /**
   * Verificar si el usuario tiene un rol
   */
  hasRole(user: UserClaims, role: UserRole): boolean {
    return this.provider.hasRole(user, role);
  }

  /**
   * Verificar si el usuario tiene un permiso
   */
  hasPermission(user: UserClaims, permission: string): boolean {
    return this.provider.hasPermission(user, permission);
  }

  /**
   * Verificar si el usuario es admin
   */
  isAdmin(user: UserClaims): boolean {
    return this.hasRole(user, UserRole.ADMIN);
  }

  /**
   * Verificar si el usuario es moderador o admin
   */
  isModerator(user: UserClaims): boolean {
    return this.hasRole(user, UserRole.MODERATOR) || this.isAdmin(user);
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

// Por defecto usa JWT, pero se puede cambiar fácilmente
export const authService = new AuthService(jwtAuthProvider);

// Ejemplo de cómo cambiar a otro proveedor:
// import { clerkAuthProvider } from './providers/clerk.provider.js';
// authService.setProvider(clerkAuthProvider);
