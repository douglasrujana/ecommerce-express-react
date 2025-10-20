/**
 * AUTH MODELS INDEX
 * 
 * Exporta todos los modelos de autenticación y los sincroniza.
 */

import { User, prisma } from './user.model.js';

// Exportar modelos
export { User, prisma };

// Sincronizar modelos con la base de datos
export async function syncAuthModels(): Promise<void> {
  try {
    // Verificar conexión a la base de datos
    await prisma.$connect();
    console.log('✅ Database connected');
    
    // Prisma maneja las migraciones automáticamente
    // Solo verificamos que el modelo esté listo
    await User.sync();
    console.log('✅ Auth models ready');
  } catch (error) {
    console.error('❌ Error initializing auth models:', error);
    throw error;
  }
}
