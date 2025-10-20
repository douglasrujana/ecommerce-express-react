/**
 * EXPRESS APPLICATION SETUP - Configuración Principal del Servidor
 * 
 * PROPÓSITO:
 * - Configurar la aplicación Express
 * - Registrar middlewares globales
 * - Definir rutas principales
 * - Configurar manejo de errores
 * - Exportar app para ser usado por el servidor
 * 
 * PATRÓN: Application Factory
 * - Crea y configura la aplicación
 * - Separado del servidor (index.ts)
 * - Facilita testing (no inicia servidor)
 * - Modular y reutilizable
 * 
 * ORDEN DE MIDDLEWARES:
 * 1. CORS y parsing
 * 2. Logging
 * 3. Rutas específicas
 * 4. Rutas de API
 * 5. Error handler (SIEMPRE AL FINAL)
 */

import express from 'express';
import cors from 'cors';
import { errorHandler } from './middlewares/error.handler.js';

// Importar rutas de features
import productRoutes from './features/products/product.routes.js';
import categoryRoutes from './features/categories/category.routes.js';
import orderRoutes from './features/orders/order.routes.js';

// Crear instancia de Express
const app = express();

/**
 * MIDDLEWARES GLOBALES
 * 
 * Se ejecutan en ORDEN para cada request
 * El orden es CRÍTICO - algunos middlewares dependen de otros
 */

/**
 * CORS (Cross-Origin Resource Sharing)
 * 
 * PROPÓSITO:
 * - Permitir requests desde diferentes dominios
 * - Configurar políticas de seguridad
 * - Habilitar cookies/credentials cross-origin
 * 
 * CONFIGURACIÓN:
 * - origin: Dominios permitidos (frontend, testing)
 * - credentials: Permite cookies y headers de auth
 * 
 * DESARROLLO vs PRODUCCIÓN:
 * - Dev: Múltiples localhost ports
 * - Prod: Dominios específicos de producción
 */
app.use(cors({
  origin: [
    'http://localhost:5173',  // Vite dev server (React)
    'http://localhost:3000',  // Create React App
    'http://localhost:5000',  // Backup port
  ],
  credentials: true           // Permite cookies y auth headers
}));

/**
 * BODY PARSING MIDDLEWARES
 * 
 * express.json():
 * - Parsea requests con Content-Type: application/json
 * - Convierte JSON string a objeto JavaScript
 * - Disponible en req.body
 * 
 * express.urlencoded():
 * - Parsea form data (application/x-www-form-urlencoded)
 * - extended: true permite objetos anidados
 */
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

/**
 * REQUEST LOGGING MIDDLEWARE
 * 
 * PROPÓSITO:
 * - Logging básico de requests
 * - Debugging y monitoring
 * - Auditoría de acceso
 * 
 * EN PRODUCCIÓN:
 * - Usar logger profesional (Winston, Pino)
 * - Incluir request ID, user ID
 * - Enviar a servicios de logging
 * - Considerar performance impact
 */
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next(); // CRÍTICO: llamar next() para continuar
});

/**
 * RUTAS ESPECÍFICAS
 * 
 * Definidas antes de las rutas de API
 * Tienen precedencia sobre rutas más generales
 */

/**
 * ROOT ROUTE - API Information
 * 
 * PROPÓSITO:
 * - Información básica de la API
 * - Documentación de endpoints disponibles
 * - Health check básico
 * - Evitar 404 en la raíz
 * 
 * ÚTIL PARA:
 * - Developers explorando la API
 * - Monitoring tools
 * - Load balancers
 */
app.get('/', (req, res) => {
  res.json({
    message: 'E-commerce API Server',
    version: '1.0.0',
    endpoints: {
      health: '/api/health',
      products: '/api/products',
      categories: '/api/categories'
    }
  });
});

/**
 * HEALTH CHECK ENDPOINT
 * 
 * PROPÓSITO:
 * - Verificar que el servidor está funcionando
 * - Monitoring y alertas
 * - Load balancer health checks
 * - Deployment verification
 * 
 * INFORMACIÓN INCLUIDA:
 * - Status del servidor
 * - Timestamp actual
 * - Environment (dev/prod)
 * - En el futuro: DB status, external services
 */
app.get('/api/health', (req, res) => {
  res.json({ 
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development',
    status: 'healthy'
    // TODO: Agregar checks de BD, Redis, etc.
  });
});

/**
 * API ROUTES - Feature-based Routing
 * 
 * PATRÓN: Modular Routing
 * - Cada feature tiene su propio router
 * - Rutas organizadas por dominio de negocio
 * - Fácil agregar/quitar features
 * - Separación de responsabilidades
 * 
 * ESTRUCTURA:
 * /api/products/* -> productRoutes
 * /api/categories/* -> categoryRoutes
 * /api/users/* -> userRoutes (futuro)
 * /api/orders/* -> orderRoutes (futuro)
 */
// Auth routes
import authRoutes from './features/auth/auth.routes.js';
app.use('/api/auth', authRoutes);

// User routes
import userRoutes from './features/users/user.routes.js';
app.use('/api/users', userRoutes);

app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/orders', orderRoutes);

// Admin routes for categories
import { adminRouter as categoryAdminRoutes } from './features/categories/category.routes.js';
app.use('/api/admin/categories', categoryAdminRoutes);

/**
 * ERROR HANDLING MIDDLEWARE
 * 
 * CRÍTICO: DEBE SER EL ÚLTIMO MIDDLEWARE
 * 
 * PROPÓSITO:
 * - Capturar todos los errores no manejados
 * - Formato consistente de respuestas de error
 * - Logging centralizado
 * - Prevenir crashes del servidor
 * 
 * FLUJO:
 * - Cualquier middleware llama next(error)
 * - Express automáticamente llama este handler
 * - Se ejecuta solo cuando hay errores
 */
app.use(errorHandler);

// Exportar la aplicación configurada
export default app;

/**
 * CONCEPTOS CLAVE PARA ENTREVISTAS:
 * 
 * 1. EXPRESS APPLICATION STRUCTURE:
 *    - Separación entre app y server
 *    - Middleware chain pattern
 *    - Modular routing
 *    - Error handling strategy
 * 
 * 2. MIDDLEWARE ORDER:
 *    - CORS antes de rutas
 *    - Body parsing antes de rutas que lo necesiten
 *    - Logging temprano para capturar todo
 *    - Error handler AL FINAL
 * 
 * 3. CORS CONFIGURATION:
 *    - Security implications
 *    - Development vs production settings
 *    - Credentials and cookies
 *    - Preflight requests
 * 
 * 4. ROUTING PATTERNS:
 *    - Feature-based organization
 *    - API versioning considerations
 *    - Route precedence
 *    - Modular composition
 * 
 * 5. HEALTH CHECK DESIGN:
 *    - Essential for production
 *    - Load balancer integration
 *    - Monitoring and alerting
 *    - Dependency checking
 * 
 * 6. ERROR HANDLING STRATEGY:
 *    - Centralized error handling
 *    - Consistent error format
 *    - Security considerations
 *    - Logging and monitoring
 * 
 * 7. SEPARATION OF CONCERNS:
 *    - App configuration vs server startup
 *    - Feature isolation
 *    - Middleware responsibility
 *    - Testing considerations
 */