/**
 * SCRIPT: Crear Usuario Admin
 * 
 * Script para crear un usuario administrador inicial
 * Útil para setup inicial o recuperación de acceso
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    console.log('🔍 Verificando usuario admin...');

    // Verificar si ya existe un admin
    const existingAdmin = await prisma.user.findFirst({
      where: { role: 'admin' },
    });

    if (existingAdmin) {
      console.log('✅ Ya existe un usuario admin:');
      console.log(`   Email: ${existingAdmin.email}`);
      console.log(`   ID: ${existingAdmin.id}`);
      console.log(`   Activo: ${existingAdmin.isActive}`);
      return;
    }

    // Datos del admin
    const adminEmail = process.env.ADMIN_EMAIL || 'admin@example.com';
    const adminPassword = process.env.ADMIN_PASSWORD || 'Admin123!';
    const adminName = process.env.ADMIN_NAME || 'Administrator';

    // Hash de la contraseña
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(adminPassword, salt);

    // Crear admin
    const admin = await prisma.user.create({
      data: {
        email: adminEmail,
        password: hashedPassword,
        name: adminName,
        role: 'admin',
        permissions: JSON.stringify([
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
        ]),
        isActive: true,
        emailVerified: true,
      },
    });

    console.log('✅ Usuario admin creado exitosamente:');
    console.log(`   Email: ${admin.email}`);
    console.log(`   Password: ${adminPassword}`);
    console.log(`   ID: ${admin.id}`);
    console.log('\n⚠️  IMPORTANTE: Cambia la contraseña después del primer login!');
  } catch (error) {
    console.error('❌ Error al crear admin:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Ejecutar script
createAdmin()
  .then(() => {
    console.log('\n✨ Script completado');
    process.exit(0);
  })
  .catch((error) => {
    console.error('\n💥 Script falló:', error);
    process.exit(1);
  });
