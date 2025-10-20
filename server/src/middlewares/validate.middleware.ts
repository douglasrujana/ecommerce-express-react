/**
 * VALIDATION MIDDLEWARE - Validación de Requests con Zod
 * 
 * PROPÓSITO:
 * - Validar datos de entrada antes de que lleguen al controller
 * - Transformar y tipar datos usando Zod schemas
 * - Proporcionar errores de validación consistentes
 * - Implementar el patrón "Fail Fast" (fallar temprano)
 * 
 * PATRÓN: Middleware Chain + Schema Validation
 * - Se ejecuta antes del controller
 * - Valida y transforma datos
 * - Pasa datos validados al siguiente middleware
 * - Maneja errores de validación de forma consistente
 * 
 * VENTAJAS:
 * - Type Safety: Los datos están tipados después de la validación
 * - Reutilizable: Mismo middleware para todas las rutas
 * - Consistente: Formato de error estándar
 * - Separación: Validación separada de lógica de negocio
 */

import express from 'express';

// Tipos de Express
type Request = express.Request;
type Response = express.Response;
type NextFunction = express.NextFunction;

// Importamos Zod desde shared (monorepo pattern)
import { z } from '../../../shared/src/index';

/**
 * INTERFACE PARA SCHEMAS DE VALIDACIÓN
 * 
 * Define qué partes del request pueden ser validadas:
 * - body: Datos del cuerpo (POST, PUT)
 * - params: Parámetros de URL (/users/:id)
 * - query: Query parameters (?page=1&limit=10)
 */
interface ValidationSchemas {
  body?: z.ZodSchema;    // Para validar req.body
  params?: z.ZodSchema;  // Para validar req.params
  query?: z.ZodSchema;   // Para validar req.query
}

/**
 * MIDDLEWARE FACTORY FUNCTION
 * 
 * PATRÓN: Higher-Order Function
 * - Recibe configuración (schemas)
 * - Retorna función middleware
 * - Permite personalizar validación por ruta
 * 
 * EJEMPLO DE USO:
 * router.post('/', validateRequest({ body: createUserSchema }), controller.create);
 * router.get('/:id', validateRequest({ params: userIdSchema }), controller.getById);
 */
export const validateRequest = (schemas: ValidationSchemas) => {
  // Retornamos el middleware real
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      /**
       * VALIDACIÓN DEL BODY
       * 
       * FLUJO:
       * 1. Si hay schema para body, validar req.body
       * 2. Zod.parse() valida y transforma los datos
       * 3. Si es válido, reemplaza req.body con datos tipados
       * 4. Si es inválido, lanza ZodError
       */
      if (schemas.body) {
        req.body = schemas.body.parse(req.body);
      }
      
      /**
       * VALIDACIÓN DE PARÁMETROS
       * 
       * EJEMPLO: /users/:id
       * - req.params = { id: "123" }
       * - Schema valida que id sea string válido
       * - Puede transformar (ej: string a number)
       */
      if (schemas.params) {
        req.params = schemas.params.parse(req.params);
      }
      
      /**
       * VALIDACIÓN DE QUERY PARAMETERS
       * 
       * EJEMPLO: /users?page=1&limit=10
       * - req.query = { page: "1", limit: "10" }
       * - Schema puede transformar strings a numbers
       * - Puede aplicar defaults y validaciones
       */
      if (schemas.query) {
        const validatedQuery = schemas.query.parse(req.query);
        // No podemos asignar directamente a req.query en Express 5
        Object.assign(req.query, validatedQuery);
      }
      
      // Si todas las validaciones pasan, continuar al siguiente middleware
      next();
      
    } catch (error) {
      /**
       * MANEJO DE ERRORES DE VALIDACIÓN
       * 
       * ZodError contiene información detallada:
       * - path: Campo que falló
       * - message: Mensaje de error
       * - code: Tipo de error (required, invalid_type, etc.)
       */
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          error: {
            message: 'Validation failed',
            code: 'VALIDATION_ERROR',
            details: (error as z.ZodError).errors, // Array detallado de errores
          },
        });
      }
      
      // Si no es ZodError, pasar al middleware de manejo de errores global
      next(error);
    }
  };
};

/**
 * EJEMPLO DE RESPUESTA DE ERROR:
 * 
 * {
 *   "error": {
 *     "message": "Validation failed",
 *     "code": "VALIDATION_ERROR",
 *     "details": [
 *       {
 *         "code": "too_small",
 *         "minimum": 1,
 *         "type": "string",
 *         "inclusive": true,
 *         "exact": false,
 *         "message": "Name is required",
 *         "path": ["name"]
 *       }
 *     ]
 *   }
 * }
 */

/**
 * CONCEPTOS CLAVE PARA ENTREVISTAS:
 * 
 * 1. ZOD SCHEMA VALIDATION:
 *    - Runtime validation + TypeScript types
 *    - parse() vs safeParse() - parse lanza error, safeParse retorna result
 *    - Transformaciones automáticas (string to number, etc.)
 *    - Mensajes de error personalizables
 * 
 * 2. MIDDLEWARE PATTERN:
 *    - Higher-order functions para configuración
 *    - Cadena de responsabilidad
 *    - Early validation (fail fast)
 *    - Separación de concerns
 * 
 * 3. TYPE SAFETY:
 *    - Después de validación, req.body está tipado
 *    - No más any types en controllers
 *    - Inferencia de tipos con z.infer<typeof schema>
 * 
 * 4. ERROR HANDLING:
 *    - Errores específicos vs errores generales
 *    - Formato consistente de respuestas de error
 *    - Información detallada para debugging
 * 
 * 5. REQUEST VALIDATION STRATEGY:
 *    - Validar en el edge (middleware)
 *    - No validar en controller (ya está validado)
 *    - Schemas reutilizables desde shared package
 * 
 * 6. MONOREPO BENEFITS:
 *    - Schemas compartidos entre frontend y backend
 *    - Mismas reglas de validación en ambos lados
 *    - Single source of truth para tipos
 */