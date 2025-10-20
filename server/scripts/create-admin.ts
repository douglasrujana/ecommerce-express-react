/**
 * CREATE ADMIN USER SCRIPT
 * 
 * Script para crear un usuario administrador inicial.
 * Útil para setup inicial del sistema.
 */

import { User, prisma } from '../src/features/auth/models/user.model.js';
import { UserRole } from '../src/features/auth/auth.interface.js';

async function createAdminUser() {
  try {
    // Conectar a la base de datos
    await prisma.$connect();
    console.log('✅ Database connected');

    // Verificar si ya existe un admin
    const existingAdmin = await User.findOne({
      email: 'admin@example.com'
    });

    if (existingAdmin) {
      console.log('⚠️  Admin user already exists');
      console.log('Email:', existingAdmin.email);
      console.log('Role:', existingAdmin.role);
      await prisma.$disconnect();
      process.exit(0);
    }

    // Crear usuario admin
    const admin = await User.create({
      email: 'admin@example.com',
      password: 'Admin123!',
      name: 'Admin User',
      role: UserRole.ADMIN,
      permissions: [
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
      ],
      isActive: true,
      emailVerified: true,
    });

    console.log('✅ Admin user created successfully!');
    console.log('');
    console.log('📧 Email:', admin.email);
    console.log('🔑 Password: Admin123!');
    console.log('👤 Role:', admin.role);
    console.log('');
    console.log('⚠️  IMPORTANT: Change the password after first login!');
    console.log('');
    console.log('🚀 You can now login at: POST /api/auth/login');
    console.log('');
    console.log('Example curl command:');
    console.log('curl -X POST http://localhost:3001/api/auth/login \\');
    console.log('  -H "Content-Type: application/json" \\');
    console.log('  -d \'{"email":"admin@example.com","password":"Admin123!"}\'');

    await prisma.$disconnect();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error creating admin user:', error);
    await prisma.$disconnect();
    process.exit(1);
  }
}

// Ejecutar script
createAdminUser();
