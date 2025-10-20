/**
 * PRODUCT SERVICE - Lógica de Negocio de Productos
 * 
 * PROPÓSITO:
 * - Implementar operaciones CRUD para productos
 * - Manejar búsquedas y filtros complejos
 * - Aplicar reglas de negocio específicas de productos
 * - Coordinar operaciones con categorías relacionadas
 * 
 * DIFERENCIAS CON CATEGORY SERVICE:
 * - Más operaciones de búsqueda (search, filter by category)
 * - Relaciones más complejas (incluye category en responses)
 * - Lógica de inventario (stock management)
 * - Operaciones de filtrado y ordenamiento
 * 
 * PATRÓN: Rich Domain Service
 * - Más funcionalidad que un CRUD básico
 * - Operaciones específicas del dominio
 * - Queries optimizadas para casos de uso
 */

import { PrismaClient } from '@prisma/client';
import type { CreateProductDto, UpdateProductDto } from '../../../../shared/src/schemas/product';

// Instancia global de Prisma
const prisma = new PrismaClient();

/**
 * PRODUCT SERVICE CLASS
 * 
 * CARACTERÍSTICAS ESPECÍFICAS:
 * - Siempre incluye categoría en respuestas
 * - Ordenamiento por fecha de creación (más recientes primero)
 * - Búsqueda full-text en nombre y descripción
 * - Filtrado por categoría
 */
export class ProductService {
  
  /**
   * OBTENER TODOS LOS PRODUCTOS
   * 
   * DIFERENCIAS CON CATEGORIES:
   * - Incluye relación con category (JOIN)
   * - Ordenamiento por createdAt DESC (más recientes primero)
   * - Más datos por producto (precio, stock, imagen)
   * 
   * OPTIMIZACIONES:
   * - include: Carga categoría en una sola query
   * - orderBy: Productos más recientes primero
   * 
   * USO TÍPICO:
   * - Página principal del e-commerce
   * - Listado completo de productos
   * - Admin panel
   */
  async getAllProducts() {
    return await prisma.product.findMany({
      include: {
        category: true, // JOIN con tabla categories
      },
      orderBy: {
        createdAt: 'desc', // Más recientes primero
      },
    });
  }

  /**
   * OBTENER PRODUCTO POR ID
   * 
   * LÓGICA DE NEGOCIO:
   * - Incluir información de categoría
   * - Útil para página de detalle de producto
   * - Información completa para decisión de compra
   * 
   * RETORNA:
   * - Producto con categoría incluida
   * - null si no existe
   */
  async getProductById(id: string) {
    return await prisma.product.findUnique({
      where: { id },
      include: {
        category: true, // Información completa de la categoría
      },
    });
  }

  /**
   * CREAR NUEVO PRODUCTO
   * 
   * VALIDACIONES AUTOMÁTICAS:
   * - categoryId debe existir (Foreign Key constraint)
   * - Datos ya validados por Zod schema
   * - Timestamps automáticos
   * 
   * RESPUESTA:
   * - Producto creado con categoría incluida
   * - Útil para mostrar confirmación al admin
   */
  async createProduct(data: CreateProductDto) {
    return await prisma.product.create({
      data,
      include: {
        category: true, // Retornar con categoría para confirmación
      },
    });
  }

  /**
   * ACTUALIZAR PRODUCTO EXISTENTE
   * 
   * CARACTERÍSTICAS:
   * - Partial update (solo campos proporcionados)
   * - updatedAt se actualiza automáticamente
   * - Validación de categoryId si se proporciona
   * 
   * CASOS DE USO:
   * - Admin actualiza precio
   * - Cambio de stock
   * - Actualización de descripción
   * - Cambio de categoría
   */
  async updateProduct(id: string, data: UpdateProductDto) {
    return await prisma.product.update({
      where: { id },
      data,
      include: {
        category: true, // Información actualizada completa
      },
    });
  }

  /**
   * ELIMINAR PRODUCTO
   * 
   * CONSIDERACIONES:
   * - Más simple que eliminar categoría
   * - No verifica OrderItems (se podría agregar)
   * - En producción: soft delete vs hard delete
   * 
   * MEJORAS FUTURAS:
   * - Verificar si está en órdenes pendientes
   * - Soft delete para mantener historial
   * - Actualizar stock a 0 en lugar de eliminar
   */
  async deleteProduct(id: string) {
    return await prisma.product.delete({
      where: { id },
    });
  }

  /**
   * OBTENER PRODUCTOS POR CATEGORÍA
   * 
   * FUNCIONALIDAD ESPECÍFICA DE PRODUCTOS:
   * - Filtrado por categoría específica
   * - Útil para navegación por categorías
   * - Mantiene ordenamiento por fecha
   * 
   * CASOS DE USO:
   * - Usuario navega por "Electronics"
   * - Filtros en la tienda
   * - Páginas de categoría específica
   */
  async getProductsByCategory(categoryId: string) {
    return await prisma.product.findMany({
      where: { categoryId }, // Filtro por categoría
      include: {
        category: true, // Incluir info de categoría
      },
      orderBy: {
        createdAt: 'desc', // Consistente con otros métodos
      },
    });
  }

  /**
   * BÚSQUEDA DE PRODUCTOS
   * 
   * FUNCIONALIDAD AVANZADA:
   * - Full-text search en nombre y descripción
   * - Case-insensitive search
   * - OR condition (busca en ambos campos)
   * 
   * PRISMA FEATURES:
   * - contains: Búsqueda de substring
   * - mode: 'insensitive': Case-insensitive
   * - OR: Múltiples condiciones
   * 
   * CASOS DE USO:
   * - Barra de búsqueda del e-commerce
   * - Autocompletado de productos
   * - Búsqueda por palabras clave
   * 
   * MEJORAS FUTURAS:
   * - Full-text search con índices
   * - Búsqueda por categoría también
   * - Ranking por relevancia
   * - Búsqueda fuzzy (typos)
   */
  async searchProducts(query: string) {
    return await prisma.product.findMany({
      where: {
        OR: [
          { 
            name: { 
              contains: query, 
              mode: 'insensitive' // Case-insensitive
            } 
          },
          { 
            description: { 
              contains: query, 
              mode: 'insensitive' 
            } 
          },
        ],
      },
      include: {
        category: true, // Información completa
      },
      orderBy: {
        createdAt: 'desc', // Consistente
      },
    });
  }

  /**
   * MÉTODOS ADICIONALES QUE SE PODRÍAN AGREGAR:
   * 
   * async getProductsInStock() {
   *   return await prisma.product.findMany({
   *     where: { stock: { gt: 0 } }
   *   });
   * }
   * 
   * async updateStock(id: string, quantity: number) {
   *   return await prisma.product.update({
   *     where: { id },
   *     data: { stock: { increment: quantity } }
   *   });
   * }
   * 
   * async getProductsByPriceRange(min: number, max: number) {
   *   return await prisma.product.findMany({
   *     where: {
   *       price: { gte: min, lte: max }
   *     }
   *   });
   * }
   */
}

/**
 * CONCEPTOS CLAVE PARA ENTREVISTAS:
 * 
 * 1. DOMAIN-SPECIFIC OPERATIONS:
 *    - Más que CRUD básico
 *    - Operaciones específicas del negocio
 *    - Search, filter, categorization
 * 
 * 2. PRISMA ADVANCED QUERIES:
 *    - include: Eager loading de relaciones
 *    - where: Filtros complejos con OR, AND
 *    - orderBy: Ordenamiento consistente
 *    - contains: Text search
 * 
 * 3. PERFORMANCE CONSIDERATIONS:
 *    - include vs select: Cuándo cargar relaciones
 *    - Indexing strategy para búsquedas
 *    - Pagination para grandes datasets
 * 
 * 4. BUSINESS LOGIC PATTERNS:
 *    - Consistent ordering across methods
 *    - Always include related data when useful
 *    - Search across multiple fields
 * 
 * 5. SCALABILITY CONSIDERATIONS:
 *    - Full-text search vs LIKE queries
 *    - Caching strategies para productos populares
 *    - Database indexing para performance
 * 
 * 6. COMPARISON WITH SIMPLER SERVICES:
 *    - Category: Simple CRUD
 *    - Product: Rich domain operations
 *    - Different complexity levels
 */