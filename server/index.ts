/**
 * SERVER ENTRY POINT - Punto de Entrada del Servidor
 * 
 * PROPÓSITO:
 * - Iniciar el servidor HTTP
 * - Configurar listeners de eventos
 * - Manejar el ciclo de vida del servidor
 * - Separar configuración de aplicación del servidor
 * 
 * PATRÓN: Separation of Concerns
 * - app.ts: Configuración de Express
 * - index.ts: Inicio del servidor
 * - config/: Variables de entorno
 * 
 * VENTAJAS:
 * - Testeable: app.ts se puede testear sin iniciar servidor
 * - Modular: Configuración separada del runtime
 * - Flexible: Diferentes formas de iniciar (HTTP, HTTPS, cluster)
 */

import app from './src/app.js';
import { config } from './src/config/index.js';
import { syncAuthModels } from './src/features/auth/models/index.js';

/**
 * INICIALIZAR MODELOS DE BASE DE DATOS
 */
async function initializeDatabase() {
  try {
    await syncAuthModels();
    console.log('✅ Database models initialized');
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    process.exit(1);
  }
}

// Inicializar base de datos antes de iniciar el servidor
await initializeDatabase();

/**
 * INICIAR SERVIDOR HTTP
 * 
 * app.listen() PARAMETERS:
 * - port: Puerto donde escuchar
 * - host: '0.0.0.0' permite conexiones externas
 * - callback: Se ejecuta cuando el servidor está listo
 * 
 * HOST CONFIGURATION:
 * - '0.0.0.0': Acepta conexiones de cualquier IP
 * - 'localhost': Solo conexiones locales
 * - Importante para Docker y deployment
 */
const server = app.listen(config.port, '0.0.0.0', () => {
  /**
   * LOGGING DE INICIO
   * 
   * Información útil para:
   * - Confirmar que el servidor inició correctamente
   * - Debugging de configuración
   * - Monitoring y logs de producción
   * - Developer experience
   */
  console.log(`🚀 Server running on port ${config.port}`);
  console.log(`📊 Environment: ${config.nodeEnv}`);
  console.log(`🔗 Health check: http://localhost:${config.port}/api/health`);
  console.log(`🔗 Root: http://localhost:${config.port}/`);
  
  /**
   * INFORMACIÓN ADICIONAL EN DESARROLLO
   */
  if (config.isDevelopment) {
    console.log(`📋 Available endpoints:`);
    console.log(`   GET  /api/products`);
    console.log(`   GET  /api/products/:id`);
    console.log(`   GET  /api/products/search?q=term`);
    console.log(`   GET  /api/categories`);
    console.log(`   GET  /api/categories/:id`);
    console.log(`   POST /api/products (admin)`);
    console.log(`   POST /api/categories (admin)`);
    console.log(`   GET  /api/orders`);
    console.log(`   POST /api/orders`);
    console.log(`   GET  /api/orders/:id`);
    console.log(`   PATCH /api/orders/:id/status`);
    console.log(`   DELETE /api/orders/:id`);
  }
});

/**
 * ERROR HANDLING - Manejo de Errores del Servidor
 * 
 * EVENTOS DEL SERVIDOR:
 * - 'error': Errores al iniciar el servidor
 * - 'close': Servidor se cierra
 * - 'connection': Nueva conexión establecida
 * 
 * ERRORES COMUNES:
 * - EADDRINUSE: Puerto ya en uso
 * - EACCES: Sin permisos para el puerto
 * - ENOTFOUND: Host no encontrado
 */
server.on('error', (error: NodeJS.ErrnoException) => {
  console.error('❌ Server error:', error.message);
  
  /**
   * MANEJO ESPECÍFICO DE ERRORES
   */
  switch (error.code) {
    case 'EADDRINUSE':
      console.error(`💥 Port ${config.port} is already in use`);
      console.error('   Try a different port or stop the other process');
      break;
      
    case 'EACCES':
      console.error(`💥 Permission denied for port ${config.port}`);
      console.error('   Try using a port > 1024 or run with sudo');
      break;
      
    default:
      console.error('💥 Unexpected server error:', error);
  }
  
  // Salir del proceso con código de error
  process.exit(1);
});

/**
 * GRACEFUL SHUTDOWN - Cierre Elegante del Servidor
 * 
 * PROPÓSITO:
 * - Cerrar conexiones activas correctamente
 * - Completar requests en progreso
 * - Limpiar recursos (BD, cache, etc.)
 * - Evitar pérdida de datos
 * 
 * SEÑALES DEL SISTEMA:
 * - SIGTERM: Terminación elegante (Docker, PM2)
 * - SIGINT: Ctrl+C en terminal
 * - SIGUSR2: Usado por nodemon para restart
 */
const gracefulShutdown = (signal: string) => {
  console.log(`\n📡 Received ${signal}, starting graceful shutdown...`);
  
  // Dejar de aceptar nuevas conexiones
  server.close((error) => {
    if (error) {
      console.error('❌ Error during server shutdown:', error);
      process.exit(1);
    }
    
    console.log('✅ Server closed successfully');
    
    /**
     * CLEANUP ADICIONAL
     * 
     * Aquí se pueden agregar:
     * - Cerrar conexiones de BD
     * - Limpiar cache
     * - Completar jobs pendientes
     * - Notificar servicios externos
     */
    
    // TODO: Cerrar conexión de Prisma
    // await prisma.$disconnect();
    
    // TODO: Cerrar conexión de Redis
    // await redis.quit();
    
    console.log('🏁 Graceful shutdown completed');
    process.exit(0);
  });
  
  /**
   * TIMEOUT DE EMERGENCIA
   * 
   * Si el shutdown toma demasiado tiempo,
   * forzar la salida para evitar procesos zombie
   */
  setTimeout(() => {
    console.error('⏰ Shutdown timeout, forcing exit');
    process.exit(1);
  }, 10000); // 10 segundos timeout
};

// Registrar listeners para señales del sistema
process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

/**
 * UNHANDLED ERRORS - Errores No Manejados
 * 
 * ÚLTIMO RECURSO:
 * - Capturar errores que no fueron manejados
 * - Logging para debugging
 * - Shutdown elegante si es crítico
 * 
 * NOTA: Idealmente no deberían ocurrir
 * Indica bugs en el código que deben ser corregidos
 */
process.on('unhandledRejection', (reason, promise) => {
  console.error('💥 Unhandled Rejection at:', promise, 'reason:', reason);
  // En producción, considerar shutdown
  if (config.isProduction) {
    gracefulShutdown('UNHANDLED_REJECTION');
  }
});

process.on('uncaughtException', (error) => {
  console.error('💥 Uncaught Exception:', error);
  // Uncaught exceptions son críticas, siempre shutdown
  gracefulShutdown('UNCAUGHT_EXCEPTION');
});

/**
 * CONCEPTOS CLAVE PARA ENTREVISTAS:
 * 
 * 1. SERVER LIFECYCLE:
 *    - Startup sequence
 *    - Event-driven architecture
 *    - Graceful shutdown patterns
 * 
 * 2. ERROR HANDLING:
 *    - Server-level vs application-level errors
 *    - Process signals (SIGTERM, SIGINT)
 *    - Unhandled errors and rejections
 * 
 * 3. PRODUCTION CONSIDERATIONS:
 *    - Health checks and monitoring
 *    - Graceful shutdowns for zero-downtime deploys
 *    - Process management (PM2, Docker)
 * 
 * 4. SEPARATION OF CONCERNS:
 *    - App configuration vs server startup
 *    - Testability considerations
 *    - Environment-specific behavior
 * 
 * 5. NETWORKING:
 *    - Host binding (0.0.0.0 vs localhost)
 *    - Port configuration
 *    - Connection handling
 * 
 * 6. OBSERVABILITY:
 *    - Startup logging
 *    - Error reporting
 *    - Health check endpoints
 * 
 * 7. DEPLOYMENT PATTERNS:
 *    - Container-friendly configuration
 *    - Environment variable usage
 *    - Signal handling for orchestrators
 */

