/**
 * PRODUCT REPOSITORY INTERFACE - Domain Layer (Port)
 * 
 * PROPÓSITO:
 * - Define el contrato para persistencia de productos
 * - Implementa el patrón Repository (DDD)
 * - Abstrae la infraestructura de persistencia
 * - Permite múltiples implementaciones (Hexagonal Architecture)
 * 
 * PATRONES APLICADOS:
 * - Repository Pattern
 * - Port/Adapter Pattern (Hexagonal Architecture)
 * - Specification Pattern (para queries complejas)
 * - Interface Segregation Principle
 */

import { Product } from '../entities/Product.js';
import { UniqueEntityID } from '../../../shared/domain/Entity.js';

/**
 * SEARCH CRITERIA
 * 
 * Especificaciones para búsquedas complejas
 */
export interface ProductSearchCriteria {
  // Filtros básicos
  name?: string;
  categoryId?: string;
  isActive?: boolean;
  
  // Filtros de precio
  minPrice?: number;
  maxPrice?: number;
  
  // Filtros de stock
  inStock?: boolean;
  minStock?: number;
  
  // Búsqueda de texto
  searchTerm?: string;
  tags?: string[];
  
  // Ordenamiento
  sortBy?: 'name' | 'price' | 'createdAt' | 'stock' | 'relevance';
  sortOrder?: 'asc' | 'desc';
  
  // Paginación
  page?: number;
  limit?: number;
}

/**
 * SEARCH RESULT
 * 
 * Resultado paginado con metadatos
 */
export interface ProductSearchResult {
  products: Product[];
  totalCount: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

/**
 * BULK OPERATION RESULT
 * 
 * Resultado de operaciones en lote
 */
export interface BulkOperationResult {
  successCount: number;
  failureCount: number;
  errors: Array<{
    productId: string;
    error: string;
  }>;
}

/**
 * PRODUCT REPOSITORY INTERFACE
 * 
 * Contrato principal para persistencia de productos
 */
export interface IProductRepository {
  /**
   * BASIC CRUD OPERATIONS
   */
  save(product: Product): Promise<void>;
  findById(id: UniqueEntityID): Promise<Product | null>;
  findBySku(sku: string): Promise<Product | null>;
  delete(id: UniqueEntityID): Promise<void>;
  exists(id: UniqueEntityID): Promise<boolean>;

  /**
   * SEARCH OPERATIONS
   */
  search(criteria: ProductSearchCriteria): Promise<ProductSearchResult>;
  findByCategory(categoryId: string, limit?: number): Promise<Product[]>;
  findByPriceRange(minPrice: number, maxPrice: number): Promise<Product[]>;
  findLowStock(threshold?: number): Promise<Product[]>;
  findOutOfStock(): Promise<Product[]>;

  /**
   * BULK OPERATIONS
   */
  saveMany(products: Product[]): Promise<BulkOperationResult>;
  updatePrices(updates: Array<{ id: UniqueEntityID; newPrice: number }>): Promise<BulkOperationResult>;
  updateStock(updates: Array<{ id: UniqueEntityID; newStock: number }>): Promise<BulkOperationResult>;

  /**
   * ANALYTICS OPERATIONS
   */
  getTotalCount(): Promise<number>;
  getCountByCategory(): Promise<Array<{ categoryId: string; count: number }>>;
  getAveragePrice(): Promise<number>;
  getTotalStockValue(): Promise<number>;

  /**
   * ADVANCED SEARCH OPERATIONS
   */
  findSimilar(productId: UniqueEntityID, limit?: number): Promise<Product[]>;
  findRecommended(userId: string, limit?: number): Promise<Product[]>;
  findTrending(limit?: number): Promise<Product[]>;
  findByTags(tags: string[], limit?: number): Promise<Product[]>;
}

/**
 * PRODUCT SEARCH ENGINE INTERFACE
 * 
 * Interfaz especializada para búsqueda avanzada
 */
export interface IProductSearchEngine {
  /**
   * FULL-TEXT SEARCH
   */
  fullTextSearch(query: string, limit?: number): Promise<Product[]>;
  
  /**
   * AUTOCOMPLETE SEARCH
   */
  autocomplete(query: string, limit?: number): Promise<string[]>;
  
  /**
   * FUZZY SEARCH
   */
  fuzzySearch(query: string, tolerance?: number): Promise<Product[]>;
  
  /**
   * FACETED SEARCH
   */
  facetedSearch(criteria: ProductSearchCriteria): Promise<{
    products: Product[];
    facets: {
      categories: Array<{ id: string; name: string; count: number }>;
      priceRanges: Array<{ min: number; max: number; count: number }>;
      tags: Array<{ tag: string; count: number }>;
    };
  }>;

  /**
   * INDEX MANAGEMENT
   */
  indexProduct(product: Product): Promise<void>;
  removeFromIndex(productId: string): Promise<void>;
  rebuildIndex(): Promise<void>;
}

/**
 * PRODUCT CACHE INTERFACE
 * 
 * Interfaz para caché de productos
 */
export interface IProductCache {
  get(key: string): Promise<Product | null>;
  set(key: string, product: Product, ttl?: number): Promise<void>;
  delete(key: string): Promise<void>;
  clear(): Promise<void>;
  
  // Cache patterns específicos
  getByCategory(categoryId: string): Promise<Product[] | null>;
  setByCategory(categoryId: string, products: Product[], ttl?: number): Promise<void>;
  
  getSearchResults(query: string): Promise<Product[] | null>;
  setSearchResults(query: string, products: Product[], ttl?: number): Promise<void>;
}

/**
 * SPECIFICATION PATTERN INTERFACES
 * 
 * Para queries complejas y reutilizables
 */
export interface ISpecification<T> {
  isSatisfiedBy(candidate: T): boolean;
  and(other: ISpecification<T>): ISpecification<T>;
  or(other: ISpecification<T>): ISpecification<T>;
  not(): ISpecification<T>;
}

export interface IProductSpecification extends ISpecification<Product> {
  toSqlWhere(): string;
  getParameters(): any[];
}

/**
 * COMMON SPECIFICATIONS
 */
export class ActiveProductSpecification implements IProductSpecification {
  isSatisfiedBy(product: Product): boolean {
    return product.isActive;
  }

  and(other: ISpecification<Product>): ISpecification<Product> {
    return new AndSpecification(this, other);
  }

  or(other: ISpecification<Product>): ISpecification<Product> {
    return new OrSpecification(this, other);
  }

  not(): ISpecification<Product> {
    return new NotSpecification(this);
  }

  toSqlWhere(): string {
    return 'is_active = ?';
  }

  getParameters(): any[] {
    return [true];
  }
}

export class InStockSpecification implements IProductSpecification {
  isSatisfiedBy(product: Product): boolean {
    return !product.stock.isEmpty();
  }

  and(other: ISpecification<Product>): ISpecification<Product> {
    return new AndSpecification(this, other);
  }

  or(other: ISpecification<Product>): ISpecification<Product> {
    return new OrSpecification(this, other);
  }

  not(): ISpecification<Product> {
    return new NotSpecification(this);
  }

  toSqlWhere(): string {
    return 'stock_quantity > 0';
  }

  getParameters(): any[] {
    return [];
  }
}

export class PriceRangeSpecification implements IProductSpecification {
  constructor(
    private minPrice: number,
    private maxPrice: number
  ) {}

  isSatisfiedBy(product: Product): boolean {
    const price = product.price.getValue();
    return price >= this.minPrice && price <= this.maxPrice;
  }

  and(other: ISpecification<Product>): ISpecification<Product> {
    return new AndSpecification(this, other);
  }

  or(other: ISpecification<Product>): ISpecification<Product> {
    return new OrSpecification(this, other);
  }

  not(): ISpecification<Product> {
    return new NotSpecification(this);
  }

  toSqlWhere(): string {
    return 'price >= ? AND price <= ?';
  }

  getParameters(): any[] {
    return [this.minPrice, this.maxPrice];
  }
}

/**
 * COMPOSITE SPECIFICATIONS
 */
class AndSpecification<T> implements ISpecification<T> {
  constructor(
    private left: ISpecification<T>,
    private right: ISpecification<T>
  ) {}

  isSatisfiedBy(candidate: T): boolean {
    return this.left.isSatisfiedBy(candidate) && this.right.isSatisfiedBy(candidate);
  }

  and(other: ISpecification<T>): ISpecification<T> {
    return new AndSpecification(this, other);
  }

  or(other: ISpecification<T>): ISpecification<T> {
    return new OrSpecification(this, other);
  }

  not(): ISpecification<T> {
    return new NotSpecification(this);
  }
}

class OrSpecification<T> implements ISpecification<T> {
  constructor(
    private left: ISpecification<T>,
    private right: ISpecification<T>
  ) {}

  isSatisfiedBy(candidate: T): boolean {
    return this.left.isSatisfiedBy(candidate) || this.right.isSatisfiedBy(candidate);
  }

  and(other: ISpecification<T>): ISpecification<T> {
    return new AndSpecification(this, other);
  }

  or(other: ISpecification<T>): ISpecification<T> {
    return new OrSpecification(this, other);
  }

  not(): ISpecification<T> {
    return new NotSpecification(this);
  }
}

class NotSpecification<T> implements ISpecification<T> {
  constructor(private spec: ISpecification<T>) {}

  isSatisfiedBy(candidate: T): boolean {
    return !this.spec.isSatisfiedBy(candidate);
  }

  and(other: ISpecification<T>): ISpecification<T> {
    return new AndSpecification(this, other);
  }

  or(other: ISpecification<T>): ISpecification<T> {
    return new OrSpecification(this, other);
  }

  not(): ISpecification<T> {
    return new NotSpecification(this);
  }
}