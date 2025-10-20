/**
 * CONFIGURATION MANAGEMENT - Variables de Entorno y Configuración
 * 
 * PROPÓSITO:
 * - Centralizar toda la configuración de la aplicación
 * - Validar variables de entorno requeridas
 * - Proporcionar defaults seguros
 * - Tipar la configuración para TypeScript
 * - Separar configuración por ambiente (dev/prod)
 * 
 * PATRÓN: Configuration Object
 * - Single source of truth para config
 * - Validación temprana (fail fast)
 * - Type safety para configuración
 * - Fácil testing con diferentes configs
 * 
 * PRINCIPIOS:
 * - 12-Factor App: Config en environment
 * - Fail fast: Validar al inicio
 * - Secure defaults: Valores seguros por defecto
 * - Environment-specific: Diferentes configs por ambiente
 */

import dotenv from 'dotenv';

/**
 * CARGAR VARIABLES DE ENTORNO
 * 
 * dotenv.config():
 * - Lee archivo .env en la raíz del proyecto
 * - Carga variables en process.env
 * - No sobrescribe variables ya existentes
 * - Permite diferentes archivos (.env.local, .env.production)
 * 
 * ORDEN DE PRECEDENCIA:
 * 1. Variables del sistema operativo
 * 2. Variables del archivo .env
 * 3. Defaults en el código
 */
dotenv.config();

/**
 * OBJETO DE CONFIGURACIÓN
 * 
 * VENTAJAS:
 * - Centralizado: Toda la config en un lugar
 * - Tipado: TypeScript conoce los tipos
 * - Validado: Se valida al cargar
 * - Documentado: Cada variable explicada
 * - Testeable: Fácil mockear para tests
 */
export const config = {
  /**
   * PUERTO DEL SERVIDOR
   * 
   * - Default: 5000 (desarrollo)
   * - Producción: Variable PORT del hosting
   * - Heroku, Railway, etc. asignan automáticamente
   */
  port: parseInt(process.env.PORT || '3001', 10),

  /**
   * AMBIENTE DE EJECUCIÓN
   * 
   * - development: Desarrollo local
   * - production: Producción
   * - test: Testing automatizado
   * 
   * Afecta:
   * - Logging level
   * - Error details
   * - Database connections
   * - Caching strategies
   */
  nodeEnv: process.env.NODE_ENV || 'development',

  /**
   * URL DE BASE DE DATOS
   * 
   * Formato: mysql://user:password@host:port/database
   * Ejemplos:
   * - Local: mysql://root@localhost:3306/ecommerce
   * - Producción: mysql://user:pass@db.example.com:3306/prod_db
   * 
   * SEGURIDAD:
   * - Nunca hardcodear en el código
   * - Usar variables de entorno
   * - Rotar credenciales regularmente
   */
  databaseUrl: process.env.DATABASE_URL,

  /**
   * CLERK AUTHENTICATION - SECRET KEY
   * 
   * - Usado para verificar tokens JWT
   * - Validar requests autenticados
   * - CRÍTICO: Mantener secreto
   * - Rotar si se compromete
   * 
   * Formato: sk_test_... (desarrollo) | sk_live_... (producción)
   */
  clerkSecretKey: process.env.CLERK_SECRET_KEY,

  /**
   * CLERK AUTHENTICATION - PUBLISHABLE KEY
   * 
   * - Usado en el frontend
   * - Público (puede estar en el código cliente)
   * - Identifica la aplicación en Clerk
   * 
   * Formato: pk_test_... (desarrollo) | pk_live_... (producción)
   */
  clerkPublishableKey: process.env.CLERK_PUBLISHABLE_KEY,

  /**
   * CONFIGURACIONES DERIVADAS
   * 
   * Calculadas basadas en otras variables
   */
  isDevelopment: process.env.NODE_ENV === 'development',
  isProduction: process.env.NODE_ENV === 'production',
  isTest: process.env.NODE_ENV === 'test',
};

/**
 * VALIDACIÓN DE VARIABLES REQUERIDAS
 * 
 * ESTRATEGIA: Fail Fast
 * - Validar al inicio de la aplicación
 * - Fallar inmediatamente si falta algo crítico
 * - Mejor que fallar en runtime
 * 
 * VARIABLES CRÍTICAS:
 * - DATABASE_URL: Sin BD no funciona nada
 * - En producción: También CLERK_SECRET_KEY
 */
const requiredEnvVars = ['DATABASE_URL'];

// En producción, Clerk es requerido
if (config.isProduction) {
  requiredEnvVars.push('CLERK_SECRET_KEY');
}

/**
 * VALIDACIÓN CON ERROR DESCRIPTIVO
 * 
 * - Itera sobre variables requeridas
 * - Lanza error específico si falta alguna
 * - Error incluye nombre de la variable
 * - Ayuda al developer a identificar el problema
 */
for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    throw new Error(
      `Missing required environment variable: ${envVar}\n` +
      `Please check your .env file or environment configuration.`
    );
  }
}

/**
 * WARNINGS PARA VARIABLES OPCIONALES
 * 
 * - No detiene la aplicación
 * - Informa sobre funcionalidad limitada
 * - Ayuda en debugging
 * - Guía para configuración completa
 */
if (!config.clerkSecretKey && !config.isTest) {
  console.warn('⚠️  CLERK_SECRET_KEY not set - authentication will not work');
  console.warn('   Set this variable to enable user authentication');
}

if (!config.clerkPublishableKey && !config.isTest) {
  console.warn('⚠️  CLERK_PUBLISHABLE_KEY not set - frontend auth may not work');
}

/**
 * LOGGING DE CONFIGURACIÓN (Solo en desarrollo)
 * 
 * Útil para debugging, pero no en producción por seguridad
 */
if (config.isDevelopment) {
  console.log('📋 Configuration loaded:');
  console.log(`   Port: ${config.port}`);
  console.log(`   Environment: ${config.nodeEnv}`);
  console.log(`   Database: ${config.databaseUrl ? '✅ Configured' : '❌ Missing'}`);
  console.log(`   Clerk Auth: ${config.clerkSecretKey ? '✅ Configured' : '❌ Missing'}`);
}

/**
 * EJEMPLO DE ARCHIVO .env
 * 
 * # Database
 * DATABASE_URL="mysql://root@localhost:3306/ecommerce_db"
 * 
 * # Clerk Authentication
 * CLERK_SECRET_KEY="sk_test_your_secret_key_here"
 * CLERK_PUBLISHABLE_KEY="pk_test_your_publishable_key_here"
 * 
 * # Server
 * PORT=3001
 * NODE_ENV=development
 */

/**
 * CONCEPTOS CLAVE PARA ENTREVISTAS:
 * 
 * 1. 12-FACTOR APP METHODOLOGY:
 *    - Config en environment variables
 *    - Separación estricta de config y código
 *    - Misma base de código, diferentes configs
 * 
 * 2. ENVIRONMENT MANAGEMENT:
 *    - development, staging, production
 *    - Diferentes configuraciones por ambiente
 *    - Secrets management
 * 
 * 3. VALIDATION STRATEGIES:
 *    - Fail fast principle
 *    - Required vs optional variables
 *    - Descriptive error messages
 * 
 * 4. SECURITY CONSIDERATIONS:
 *    - Never commit secrets to git
 *    - Use .env.example for documentation
 *    - Rotate secrets regularly
 *    - Different keys for different environments
 * 
 * 5. TYPE SAFETY:
 *    - Typed configuration object
 *    - Parse numbers from strings
 *    - Boolean derivations
 * 
 * 6. DEBUGGING SUPPORT:
 *    - Logging in development
 *    - Warnings for missing optional config
 *    - Clear error messages
 * 
 * 7. TESTING CONSIDERATIONS:
 *    - Easy to mock configuration
 *    - Test-specific environment
 *    - Isolated test configuration
 */