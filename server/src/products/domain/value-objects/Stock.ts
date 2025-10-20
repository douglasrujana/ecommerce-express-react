/**
 * STOCK VALUE OBJECT - Domain Layer
 * 
 * PROPÓSITO:
 * - Encapsula la lógica de inventario y stock
 * - Garantiza que el stock nunca sea negativo
 * - Implementa algoritmos de gestión de inventario
 * - Maneja alertas de stock bajo
 * 
 * ALGORITMOS ESPECIALIZADOS:
 * - Algoritmo de stock de seguridad
 * - Predicción de agotamiento
 * - Optimización de reorden
 */

import { ValueObject, DomainValidationError } from '../../../shared/domain/ValueObject.js';

interface StockProps {
  quantity: number;
  reserved: number;
  lowStockThreshold: number;
  reorderPoint: number;
}

export class Stock extends ValueObject<StockProps> {
  // Constantes para gestión de inventario
  private static readonly MIN_QUANTITY = 0;
  private static readonly MAX_QUANTITY = 999999;
  private static readonly DEFAULT_LOW_STOCK_THRESHOLD = 10;
  private static readonly DEFAULT_REORDER_POINT = 5;

  private constructor(props: StockProps) {
    super(props);
  }

  /**
   * FACTORY METHODS
   */
  public static create(
    quantity: number,
    reserved: number = 0,
    lowStockThreshold: number = Stock.DEFAULT_LOW_STOCK_THRESHOLD,
    reorderPoint: number = Stock.DEFAULT_REORDER_POINT
  ): Stock {
    return new Stock({
      quantity,
      reserved,
      lowStockThreshold,
      reorderPoint
    });
  }

  public static empty(): Stock {
    return new Stock({
      quantity: 0,
      reserved: 0,
      lowStockThreshold: Stock.DEFAULT_LOW_STOCK_THRESHOLD,
      reorderPoint: Stock.DEFAULT_REORDER_POINT
    });
  }

  /**
   * VALIDATION - ALGORITMOS DE VALIDACIÓN
   */
  protected validate(props: StockProps): void {
    // Validar quantity
    if (!Number.isInteger(props.quantity) || props.quantity < Stock.MIN_QUANTITY) {
      throw new DomainValidationError(
        `Stock quantity must be a non-negative integer, got: ${props.quantity}`
      );
    }

    if (props.quantity > Stock.MAX_QUANTITY) {
      throw new DomainValidationError(
        `Stock quantity cannot exceed ${Stock.MAX_QUANTITY}, got: ${props.quantity}`
      );
    }

    // Validar reserved
    if (!Number.isInteger(props.reserved) || props.reserved < 0) {
      throw new DomainValidationError(
        `Reserved stock must be a non-negative integer, got: ${props.reserved}`
      );
    }

    if (props.reserved > props.quantity) {
      throw new DomainValidationError(
        `Reserved stock (${props.reserved}) cannot exceed total quantity (${props.quantity})`
      );
    }

    // Validar thresholds
    if (!Number.isInteger(props.lowStockThreshold) || props.lowStockThreshold < 0) {
      throw new DomainValidationError(
        `Low stock threshold must be a non-negative integer, got: ${props.lowStockThreshold}`
      );
    }

    if (!Number.isInteger(props.reorderPoint) || props.reorderPoint < 0) {
      throw new DomainValidationError(
        `Reorder point must be a non-negative integer, got: ${props.reorderPoint}`
      );
    }

    if (props.reorderPoint > props.lowStockThreshold) {
      throw new DomainValidationError(
        `Reorder point (${props.reorderPoint}) should not exceed low stock threshold (${props.lowStockThreshold})`
      );
    }
  }

  /**
   * BUSINESS OPERATIONS - OPERACIONES DE INVENTARIO
   */

  /**
   * REDUCIR STOCK
   * 
   * Algoritmo que verifica disponibilidad antes de reducir
   */
  public reduce(quantity: number): Stock {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new DomainValidationError('Reduction quantity must be a non-negative integer');
    }

    const availableStock = this.getAvailableQuantity();
    if (quantity > availableStock) {
      throw new DomainValidationError(
        `Cannot reduce stock by ${quantity}. Available: ${availableStock}, Total: ${this.props.quantity}, Reserved: ${this.props.reserved}`
      );
    }

    return new Stock({
      ...this.props,
      quantity: this.props.quantity - quantity
    });
  }

  /**
   * AUMENTAR STOCK
   */
  public increase(quantity: number): Stock {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new DomainValidationError('Increase quantity must be a non-negative integer');
    }

    const newQuantity = this.props.quantity + quantity;
    if (newQuantity > Stock.MAX_QUANTITY) {
      throw new DomainValidationError(
        `Cannot increase stock. New quantity (${newQuantity}) would exceed maximum (${Stock.MAX_QUANTITY})`
      );
    }

    return new Stock({
      ...this.props,
      quantity: newQuantity
    });
  }

  /**
   * RESERVAR STOCK
   * 
   * Algoritmo para reservar stock sin reducir la cantidad total
   */
  public reserve(quantity: number): Stock {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new DomainValidationError('Reserve quantity must be a non-negative integer');
    }

    const availableStock = this.getAvailableQuantity();
    if (quantity > availableStock) {
      throw new DomainValidationError(
        `Cannot reserve ${quantity} units. Available: ${availableStock}`
      );
    }

    return new Stock({
      ...this.props,
      reserved: this.props.reserved + quantity
    });
  }

  /**
   * LIBERAR STOCK RESERVADO
   */
  public releaseReserved(quantity: number): Stock {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new DomainValidationError('Release quantity must be a non-negative integer');
    }

    if (quantity > this.props.reserved) {
      throw new DomainValidationError(
        `Cannot release ${quantity} units. Reserved: ${this.props.reserved}`
      );
    }

    return new Stock({
      ...this.props,
      reserved: this.props.reserved - quantity
    });
  }

  /**
   * CONFIRMAR VENTA (reduce quantity y reserved)
   */
  public confirmSale(quantity: number): Stock {
    if (!Number.isInteger(quantity) || quantity < 0) {
      throw new DomainValidationError('Sale quantity must be a non-negative integer');
    }

    if (quantity > this.props.reserved) {
      throw new DomainValidationError(
        `Cannot confirm sale of ${quantity} units. Reserved: ${this.props.reserved}`
      );
    }

    return new Stock({
      ...this.props,
      quantity: this.props.quantity - quantity,
      reserved: this.props.reserved - quantity
    });
  }

  /**
   * ACTUALIZAR THRESHOLDS
   */
  public updateThresholds(lowStockThreshold: number, reorderPoint: number): Stock {
    return new Stock({
      ...this.props,
      lowStockThreshold,
      reorderPoint
    });
  }

  /**
   * BUSINESS QUERIES - CONSULTAS DE NEGOCIO
   */

  public canReduce(quantity: number): boolean {
    return quantity <= this.getAvailableQuantity();
  }

  public canReserve(quantity: number): boolean {
    return quantity <= this.getAvailableQuantity();
  }

  public isEmpty(): boolean {
    return this.props.quantity === 0;
  }

  public isLow(): boolean {
    return this.props.quantity <= this.props.lowStockThreshold;
  }

  public needsReorder(): boolean {
    return this.props.quantity <= this.props.reorderPoint;
  }

  public getAvailableQuantity(): number {
    return this.props.quantity - this.props.reserved;
  }

  public getReservedQuantity(): number {
    return this.props.reserved;
  }

  public getTotalQuantity(): number {
    return this.props.quantity;
  }

  /**
   * ALGORITMOS AVANZADOS DE INVENTARIO
   */

  /**
   * ALGORITMO DE STOCK DE SEGURIDAD
   * 
   * Calcula el stock de seguridad basado en demanda histórica
   */
  public calculateSafetyStock(
    averageDailyDemand: number,
    leadTimeDays: number,
    serviceLevel: number = 0.95
  ): number {
    if (averageDailyDemand < 0 || leadTimeDays < 0 || serviceLevel < 0 || serviceLevel > 1) {
      throw new DomainValidationError('Invalid parameters for safety stock calculation');
    }

    // Algoritmo simplificado: Safety Stock = Z-score * sqrt(lead time) * std deviation
    // Para simplificar, usamos 1.65 como Z-score para 95% service level
    const zScore = serviceLevel >= 0.95 ? 1.65 : 1.28; // 95% o 90%
    const demandVariation = averageDailyDemand * 0.2; // Asumimos 20% de variación
    
    const safetyStock = Math.ceil(
      zScore * Math.sqrt(leadTimeDays) * demandVariation
    );

    return Math.max(safetyStock, 0);
  }

  /**
   * ALGORITMO DE PUNTO DE REORDEN ÓPTIMO
   * 
   * Calcula cuándo reordenar basado en demanda y lead time
   */
  public calculateOptimalReorderPoint(
    averageDailyDemand: number,
    leadTimeDays: number,
    serviceLevel: number = 0.95
  ): number {
    const safetyStock = this.calculateSafetyStock(averageDailyDemand, leadTimeDays, serviceLevel);
    const leadTimeDemand = Math.ceil(averageDailyDemand * leadTimeDays);
    
    return leadTimeDemand + safetyStock;
  }

  /**
   * PREDICCIÓN DE AGOTAMIENTO
   * 
   * Algoritmo que predice cuándo se agotará el stock
   */
  public predictStockoutDate(averageDailyDemand: number): Date | null {
    if (averageDailyDemand <= 0) {
      return null; // No se puede predecir sin demanda
    }

    const availableStock = this.getAvailableQuantity();
    if (availableStock <= 0) {
      return new Date(); // Ya agotado
    }

    const daysUntilStockout = Math.floor(availableStock / averageDailyDemand);
    const stockoutDate = new Date();
    stockoutDate.setDate(stockoutDate.getDate() + daysUntilStockout);
    
    return stockoutDate;
  }

  /**
   * ALGORITMO DE ROTACIÓN DE INVENTARIO
   * 
   * Calcula la velocidad de rotación del inventario
   */
  public calculateTurnoverRate(soldQuantityPeriod: number, periodDays: number): number {
    if (periodDays <= 0 || this.props.quantity <= 0) {
      return 0;
    }

    const averageInventory = this.props.quantity; // Simplificado
    const annualizedSales = (soldQuantityPeriod / periodDays) * 365;
    
    return annualizedSales / averageInventory;
  }

  /**
   * ANÁLISIS DE STOCK
   */
  public getStockAnalysis(): {
    status: 'CRITICAL' | 'LOW' | 'NORMAL' | 'OVERSTOCKED';
    availableQuantity: number;
    reservedQuantity: number;
    totalQuantity: number;
    needsReorder: boolean;
    isLow: boolean;
    utilizationRate: number;
  } {
    const availableQuantity = this.getAvailableQuantity();
    const utilizationRate = this.props.quantity > 0 
      ? (this.props.reserved / this.props.quantity) * 100 
      : 0;

    let status: 'CRITICAL' | 'LOW' | 'NORMAL' | 'OVERSTOCKED';
    
    if (this.isEmpty()) {
      status = 'CRITICAL';
    } else if (this.needsReorder()) {
      status = 'CRITICAL';
    } else if (this.isLow()) {
      status = 'LOW';
    } else if (this.props.quantity > this.props.lowStockThreshold * 5) {
      status = 'OVERSTOCKED';
    } else {
      status = 'NORMAL';
    }

    return {
      status,
      availableQuantity,
      reservedQuantity: this.props.reserved,
      totalQuantity: this.props.quantity,
      needsReorder: this.needsReorder(),
      isLow: this.isLow(),
      utilizationRate: Math.round(utilizationRate * 100) / 100
    };
  }

  /**
   * GETTERS
   */
  public getValue(): number {
    return this.props.quantity;
  }

  public getLowStockThreshold(): number {
    return this.props.lowStockThreshold;
  }

  public getReorderPoint(): number {
    return this.props.reorderPoint;
  }

  /**
   * STATIC UTILITIES
   */
  public static getMaxQuantity(): number {
    return Stock.MAX_QUANTITY;
  }

  public static getMinQuantity(): number {
    return Stock.MIN_QUANTITY;
  }
}