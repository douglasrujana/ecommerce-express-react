/**
 * JWT PROVIDER - Implementación de Autenticación con JWT
 * 
 * Proveedor de autenticación usando JSON Web Tokens con claims de roles.
 * Implementa la interfaz IAuthProvider para ser intercambiable.
 */

import jwt from 'jsonwebtoken';
import { 
  IAuthProvider, 
  UserClaims, 
  AuthTokens, 
  RegisterData, 
  LoginData, 
  AuthUser,
  UserRole 
} from '../auth.interface.js';
import { User } from '../models/user.model.js';

// ============================================================================
// CONFIGURATION
// ============================================================================

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';
const JWT_REFRESH_SECRET = process.env.JWT_REFRESH_SECRET || 'your-refresh-secret-key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h'; // 24 horas
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '30d'; // 30 días

// ============================================================================
// JWT PROVIDER
// ============================================================================

export class JWTAuthProvider implements IAuthProvider {
  /**
   * Registrar nuevo usuario
   */
  async register(data: RegisterData): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    console.log('🔍 Checking if user exists:', data.email);
    
    // Verificar si el usuario ya existe
    const existingUser = await User.findOne({ email: data.email });
    
    console.log('📧 Existing user found:', existingUser ? 'YES' : 'NO');
    
    if (existingUser) {
      console.log('❌ User already exists:', existingUser.email);
      const error: any = new Error('El email ya está registrado');
      error.code = 'EMAIL_EXISTS';
      throw error;
    }

    console.log('✅ Creating new user:', data.email);
    
    // Crear usuario
    const user = await User.create({
      email: data.email,
      password: data.password,
      name: data.name,
      role: data.role || UserRole.USER,
      permissions: this.getDefaultPermissions(data.role || UserRole.USER),
    });

    console.log('✅ User created successfully:', user.id);

    // Generar tokens
    const tokens = await this.generateTokens(user);

    return {
      user: this.mapToAuthUser(user),
      tokens,
    };
  }

  /**
   * Iniciar sesión
   */
  async login(data: LoginData): Promise<{ user: AuthUser; tokens: AuthTokens }> {
    console.log('🔐 Login attempt for:', data.email);
    
    // Buscar usuario
    const user = await User.findOne({ email: data.email });
    console.log('👤 User found:', user ? 'YES' : 'NO');
    
    if (!user) {
      console.log('❌ User not found in database');
      throw new Error('Invalid credentials');
    }

    console.log('🔑 Checking password...');
    // Verificar contraseña
    const isValidPassword = await user.comparePassword(data.password);
    console.log('🔑 Password valid:', isValidPassword);
    
    if (!isValidPassword) {
      console.log('❌ Invalid password');
      throw new Error('Invalid credentials');
    }

    // Verificar si está activo
    if (!user.isActive) {
      console.log('❌ Account is disabled');
      throw new Error('Account is disabled');
    }

    console.log('✅ Login successful for:', user.email);
    
    // Actualizar último login
    await user.update({ lastLoginAt: new Date() });

    // Generar tokens
    const tokens = await this.generateTokens(user);

    return {
      user: this.mapToAuthUser(user),
      tokens,
    };
  }

  /**
   * Refrescar token de acceso
   */
  async refreshToken(refreshToken: string): Promise<AuthTokens> {
    try {
      // Verificar refresh token
      const decoded = jwt.verify(refreshToken, JWT_REFRESH_SECRET) as UserClaims;

      // Buscar usuario
      const user = await User.findByPk(decoded.id);
      if (!user || !user.isActive) {
        throw new Error('Invalid refresh token');
      }

      // Generar nuevos tokens
      return this.generateTokens(user);
    } catch (error) {
      throw new Error('Invalid refresh token');
    }
  }

  /**
   * Verificar y decodificar token
   */
  async verifyToken(token: string): Promise<UserClaims> {
    try {
      const decoded = jwt.verify(token, JWT_SECRET) as UserClaims;
      
      // Verificar que el usuario aún existe y está activo
      const user = await User.findByPk(decoded.id);
      if (!user || !user.isActive) {
        throw new Error('User not found or inactive');
      }

      return decoded;
    } catch (error) {
      throw new Error('Invalid token');
    }
  }

  /**
   * Revocar token (logout)
   * Nota: En JWT stateless, esto requeriría una blacklist en Redis
   * Por ahora, solo validamos el token
   */
  async revokeToken(token: string): Promise<void> {
    // TODO: Implementar blacklist en Redis para tokens revocados
    // Por ahora, el cliente debe eliminar el token
    await this.verifyToken(token);
  }

  /**
   * Obtener usuario por ID
   */
  async getUserById(id: string): Promise<AuthUser | null> {
    const user = await User.findByPk(id);
    return user ? this.mapToAuthUser(user) : null;
  }

  /**
   * Verificar si el usuario tiene un rol específico
   */
  hasRole(user: UserClaims, role: UserRole): boolean {
    return user.role === role;
  }

  /**
   * Verificar si el usuario tiene un permiso específico
   */
  hasPermission(user: UserClaims, permission: string): boolean {
    return user.permissions?.includes(permission) || false;
  }

  // ============================================================================
  // PRIVATE METHODS
  // ============================================================================

  /**
   * Generar access y refresh tokens
   */
  private async generateTokens(user: User): Promise<AuthTokens> {
    const claims: UserClaims = {
      id: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions,
    };

    const accessToken = jwt.sign(claims, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
    });

    const refreshToken = jwt.sign(
      { id: user.id, email: user.email },
      JWT_REFRESH_SECRET,
      { expiresIn: JWT_REFRESH_EXPIRES_IN }
    );

    return {
      accessToken,
      refreshToken,
      expiresIn: this.getExpiresInSeconds(JWT_EXPIRES_IN),
    };
  }

  /**
   * Convertir User model a AuthUser
   */
  private mapToAuthUser(user: User): AuthUser {
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      permissions: user.permissions,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    };
  }

  /**
   * Obtener permisos por defecto según el rol
   */
  private getDefaultPermissions(role: UserRole): string[] {
    switch (role) {
      case UserRole.ADMIN:
        return [
          'categories:read',
          'categories:write',
          'categories:delete',
          'products:read',
          'products:write',
          'products:delete',
          'orders:read',
          'orders:write',
          'users:read',
          'users:write',
        ];
      case UserRole.MODERATOR:
        return [
          'categories:read',
          'categories:write',
          'products:read',
          'products:write',
          'orders:read',
        ];
      case UserRole.USER:
      default:
        return [
          'categories:read',
          'products:read',
          'orders:read',
        ];
    }
  }

  /**
   * Convertir tiempo de expiración a segundos
   */
  private getExpiresInSeconds(expiresIn: string): number {
    const match = expiresIn.match(/^(\d+)([smhd])$/);
    if (!match) return 900; // 15 minutos por defecto

    const value = parseInt(match[1]);
    const unit = match[2];

    switch (unit) {
      case 's': return value;
      case 'm': return value * 60;
      case 'h': return value * 3600;
      case 'd': return value * 86400;
      default: return 900;
    }
  }
}

// ============================================================================
// SINGLETON INSTANCE
// ============================================================================

export const jwtAuthProvider = new JWTAuthProvider();
