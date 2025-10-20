/**
 * USER ROUTES - Rutas de Usuarios
 */

import { Router } from 'express';
import { authenticate, requireAdmin } from '../auth/auth.middleware.js';
import { prisma } from '../auth/models/user.model.js';

const router = Router();

/**
 * GET /api/users
 * Listar todos los usuarios (solo admin)
 */
router.get('/', authenticate, requireAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        emailVerified: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      data: {
        users,
        total: users.length,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        message: 'Error al obtener usuarios',
        code: 'FETCH_USERS_ERROR',
      },
    });
  }
});

/**
 * PUT /api/users/:id
 * Actualizar usuario (solo admin)
 */
router.put('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { email, name, role, isActive, password } = req.body;

    // Verificar si el usuario existe
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      res.status(404).json({
        success: false,
        error: {
          message: 'Usuario no encontrado',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    // Verificar si el email ya está en uso por otro usuario
    if (email && email !== existingUser.email) {
      const emailExists = await prisma.user.findUnique({ where: { email } });
      if (emailExists) {
        res.status(409).json({
          success: false,
          error: {
            message: 'El email ya está en uso',
            code: 'EMAIL_EXISTS',
          },
        });
        return;
      }
    }

    const updateData: any = {
      email,
      name,
      role,
      isActive,
    };

    // Solo actualizar password si se proporciona
    if (password) {
      const bcrypt = await import('bcrypt');
      const salt = await bcrypt.genSalt(10);
      updateData.password = await bcrypt.hash(password, salt);
    }

    const user = await prisma.user.update({
      where: { id },
      data: updateData,
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.json({
      success: true,
      data: { user },
    });
  } catch (error: any) {
    console.error('Error updating user:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error al actualizar usuario',
        code: 'UPDATE_USER_ERROR',
      },
    });
  }
});

/**
 * DELETE /api/users/:id
 * Eliminar usuario (solo admin)
 */
router.delete('/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    // Verificar si el usuario existe
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user) {
      res.status(404).json({
        success: false,
        error: {
          message: 'Usuario no encontrado',
          code: 'USER_NOT_FOUND',
        },
      });
      return;
    }

    // Prevenir que el admin se elimine a sí mismo
    if (req.user && req.user.id === id) {
      res.status(400).json({
        success: false,
        error: {
          message: 'No puedes eliminar tu propia cuenta',
          code: 'CANNOT_DELETE_SELF',
        },
      });
      return;
    }

    await prisma.user.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Usuario eliminado exitosamente',
    });
  } catch (error: any) {
    console.error('Error deleting user:', error);
    res.status(500).json({
      success: false,
      error: {
        message: 'Error al eliminar usuario',
        code: 'DELETE_USER_ERROR',
      },
    });
  }
});

export default router;
