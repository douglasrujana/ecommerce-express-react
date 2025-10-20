/**
 * BASE VALUE OBJECT - Domain Layer
 * 
 * PROPÓSITO:
 * - Clase base para todos los Value Objects del dominio
 * - Implementa inmutabilidad y equality por valor
 * - Validación de invariantes de dominio
 * - Encapsulación de lógica de negocio
 * 
 * PATRONES APLICADOS:
 * - Value Object Pattern (DDD)
 * - Immutable Object Pattern
 * - Template Method Pattern
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja valores inmutables
 * - Open/Closed: Extensible para nuevos value objects
 * - Interface Segregation: Interfaz mínima y cohesiva
 */

export abstract class ValueObject<T> {
  protected readonly props: T;

  constructor(props: T) {
    this.validate(props);
    this.props = Object.freeze(props); // Inmutabilidad
  }

  /**
   * VALIDATION TEMPLATE METHOD
   * 
   * Cada Value Object debe implementar su propia validación
   * Garantiza que solo se creen objetos válidos
   */
  protected abstract validate(props: T): void;

  /**
   * EQUALITY BY VALUE
   * 
   * Dos Value Objects son iguales si todos sus valores son iguales
   * Implementa el concepto de igualdad por valor de DDD
   */
  public equals(vo?: ValueObject<T>): boolean {
    if (vo === null || vo === undefined) {
      return false;
    }

    if (vo.props === undefined) {
      return false;
    }

    return this.deepEquals(this.props, vo.props);
  }

  /**
   * DEEP EQUALITY ALGORITHM
   * 
   * Algoritmo optimizado para comparación profunda
   * Maneja objetos anidados, arrays y tipos primitivos
   */
  private deepEquals(a: any, b: any): boolean {
    if (a === b) return true;

    if (a instanceof Date && b instanceof Date) {
      return a.getTime() === b.getTime();
    }

    if (!a || !b || (typeof a !== 'object' && typeof b !== 'object')) {
      return a === b;
    }

    if (a === null || a === undefined || b === null || b === undefined) {
      return false;
    }

    if (a.prototype !== b.prototype) return false;

    let keys = Object.keys(a);
    if (keys.length !== Object.keys(b).length) {
      return false;
    }

    return keys.every(k => this.deepEquals(a[k], b[k]));
  }

  /**
   * GETTERS
   */
  public getValue(): T {
    return this.props;
  }
}

/**
 * DOMAIN VALIDATION ERROR
 * 
 * Error específico para violaciones de reglas de dominio
 * Permite manejo granular de errores de validación
 */
export class DomainValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'DomainValidationError';
  }
}

/**
 * VALIDATION UTILITIES
 * 
 * Utilidades comunes para validación de Value Objects
 * Algoritmos optimizados para casos de uso frecuentes
 */
export class ValidationUtils {
  /**
   * EMAIL VALIDATION
   * Algoritmo optimizado usando regex compilada
   */
  private static emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  
  static isValidEmail(email: string): boolean {
    return this.emailRegex.test(email);
  }

  /**
   * PRICE VALIDATION
   * Validación específica para precios monetarios
   */
  static isValidPrice(price: number): boolean {
    return price >= 0 && Number.isFinite(price) && price <= Number.MAX_SAFE_INTEGER;
  }

  /**
   * STRING LENGTH VALIDATION
   * Optimizado para strings largos
   */
  static isValidLength(str: string, min: number, max: number): boolean {
    const length = str.length;
    return length >= min && length <= max;
  }

  /**
   * NUMERIC RANGE VALIDATION
   * Validación eficiente para rangos numéricos
   */
  static isInRange(value: number, min: number, max: number): boolean {
    return value >= min && value <= max;
  }
}