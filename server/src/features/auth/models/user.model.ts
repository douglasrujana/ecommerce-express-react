/**
 * USER MODEL - Modelo de Usuario con Roles (Prisma)
 * 
 * Modelo de base de datos para usuarios con soporte de roles y permisos.
 * Usa Prisma como ORM.
 */

import { PrismaClient, User as PrismaUser } from '@prisma/client';
import { UserRole } from '../auth.interface.js';
import bcrypt from 'bcrypt';

// ============================================================================
// PRISMA CLIENT
// ============================================================================

const prisma = new PrismaClient();

// ============================================================================
// USER MODEL EXTENSIONS
// ============================================================================

/**
 * Clase extendida de User con métodos adicionales
 */
export class User {
  private data: PrismaUser;

  constructor(data: PrismaUser) {
    this.data = data;
  }

  // Getters para acceder a los datos
  get id() { return this.data.id; }
  get email() { return this.data.email; }
  get password() { return this.data.password; }
  get name() { return this.data.name; }
  get role() { return this.data.role as UserRole; }
  get permissions() { 
    try {
      return JSON.parse(this.data.permissions) as string[];
    } catch {
      return [];
    }
  }
  get isActive() { return this.data.isActive; }
  get emailVerified() { return this.data.emailVerified; }
  get lastLoginAt() { return this.data.lastLoginAt; }
  get createdAt() { return this.data.createdAt; }
  get updatedAt() { return this.data.updatedAt; }

  /**
   * Verificar contraseña
   */
  async comparePassword(candidatePassword: string): Promise<boolean> {
    if (!this.password) return false;
    return bcrypt.compare(candidatePassword, this.password);
  }

  /**
   * Verificar si el usuario tiene un rol específico
   */
  hasRole(role: UserRole): boolean {
    return this.role === role;
  }

  /**
   * Verificar si el usuario tiene un permiso específico
   */
  hasPermission(permission: string): boolean {
    return this.permissions.includes(permission);
  }

  /**
   * Convertir a objeto seguro (sin password)
   */
  toSafeObject() {
    const { password, ...safeUser } = this.data;
    return {
      ...safeUser,
      permissions: this.permissions,
    };
  }

  /**
   * Obtener datos raw de Prisma
   */
  toJSON() {
    return this.data;
  }

  // ============================================================================
  // STATIC METHODS
  // ============================================================================

  /**
   * Hash de contraseña
   */
  static async hashPassword(password: string): Promise<string> {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  /**
   * Crear usuario
   */
  static async create(data: {
    email: string;
    password: string;
    name?: string;
    role?: UserRole;
    permissions?: string[];
    isActive?: boolean;
    emailVerified?: boolean;
  }): Promise<User> {
    const hashedPassword = await this.hashPassword(data.password);
    
    const user = await prisma.user.create({
      data: {
        email: data.email,
        password: hashedPassword,
        name: data.name,
        role: data.role || UserRole.USER,
        permissions: JSON.stringify(data.permissions || []),
        isActive: data.isActive ?? true,
        emailVerified: data.emailVerified ?? false,
      },
    });

    return new User(user);
  }

  /**
   * Buscar usuario por email
   */
  static async findOne(where: { email?: string; id?: string }): Promise<User | null> {
    let user = null;

    if (where.email) {
      user = await prisma.user.findUnique({
        where: { email: where.email },
      });
    } else if (where.id) {
      user = await prisma.user.findUnique({
        where: { id: where.id },
      });
    }

    return user ? new User(user) : null;
  }

  /**
   * Buscar usuario por ID
   */
  static async findByPk(id: string): Promise<User | null> {
    const user = await prisma.user.findUnique({
      where: { id },
    });

    return user ? new User(user) : null;
  }

  /**
   * Actualizar usuario
   */
  async update(data: {
    email?: string;
    password?: string;
    name?: string;
    role?: UserRole;
    permissions?: string[];
    isActive?: boolean;
    emailVerified?: boolean;
    lastLoginAt?: Date;
  }): Promise<User> {
    const updateData: any = { ...data };

    // Hash password si se está actualizando
    if (data.password) {
      updateData.password = await User.hashPassword(data.password);
    }

    // Convertir permissions a JSON string
    if (data.permissions) {
      updateData.permissions = JSON.stringify(data.permissions);
    }

    const updated = await prisma.user.update({
      where: { id: this.id },
      data: updateData,
    });

    this.data = updated;
    return this;
  }

  /**
   * Sincronizar modelo (para compatibilidad)
   */
  static async sync(options?: { alter?: boolean }): Promise<void> {
    // Prisma maneja las migraciones automáticamente
    // Este método existe solo para compatibilidad con el código existente
    console.log('✅ User model ready (Prisma)');
  }
}

// ============================================================================
// EXPORT PRISMA CLIENT
// ============================================================================

export { prisma };
