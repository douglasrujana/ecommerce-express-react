/**
 * PRODUCT ENTITY - Domain Layer
 * 
 * PROPÓSITO:
 * - Entidad raíz del agregado Product
 * - Encapsula reglas de negocio del producto
 * - Maneja eventos de dominio relacionados con productos
 * - Garantiza invariantes de dominio
 * 
 * PATRONES APLICADOS:
 * - Aggregate Root Pattern (DDD)
 * - Entity Pattern
 * - Domain Event Pattern
 * - Factory Pattern (para creación)
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja lógica de producto
 * - Open/Closed: Extensible para nuevos tipos de producto
 * - Liskov Substitution: Cumple contrato de Entity
 */

import { Entity, UniqueEntityID } from '../../../shared/domain/Entity.js';
import { DomainEvent } from '../../../shared/domain/DomainEvent.js';
import { Price } from '../value-objects/Price.js';
import { ProductName } from '../value-objects/ProductName.js';
import { ProductDescription } from '../value-objects/ProductDescription.js';
import { Stock } from '../value-objects/Stock.js';
import { CategoryId } from '../value-objects/CategoryId.js';

/**
 * PRODUCT PROPERTIES INTERFACE
 * 
 * Define la estructura interna del producto
 * Usa Value Objects para garantizar validez
 */
interface ProductProps {
  name: ProductName;
  description: ProductDescription;
  price: Price;
  stock: Stock;
  categoryId: CategoryId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
  tags: string[];
  imageUrls: string[];
  sku: string;
  weight?: number;
  dimensions?: {
    length: number;
    width: number;
    height: number;
  };
}

/**
 * PRODUCT AGGREGATE ROOT
 * 
 * Entidad principal que maneja toda la lógica de productos
 */
export class Product extends Entity<UniqueEntityID> {
  private props: ProductProps;

  private constructor(props: ProductProps, id?: UniqueEntityID) {
    super(id || new UniqueEntityID());
    this.props = props;
  }

  /**
   * FACTORY METHOD - CREAR PRODUCTO
   * 
   * Factory method que garantiza creación válida
   * Aplica reglas de negocio y emite eventos
   */
  public static create(
    props: Omit<ProductProps, 'createdAt' | 'updatedAt' | 'isActive'>,
    id?: UniqueEntityID
  ): Product {
    const product = new Product({
      ...props,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }, id);

    // Emitir evento de dominio
    product.addDomainEvent(new ProductCreatedEvent(
      product.id.toString(),
      {
        name: props.name.getValue(),
        price: props.price.getValue(),
        categoryId: props.categoryId.getValue(),
        sku: props.sku
      }
    ));

    return product;
  }

  /**
   * FACTORY METHOD - RECONSTITUIR DESDE PERSISTENCIA
   * 
   * Recrea el producto desde datos persistidos
   * No emite eventos (ya existía)
   */
  public static reconstitute(props: ProductProps, id: UniqueEntityID): Product {
    return new Product(props, id);
  }

  /**
   * BUSINESS METHODS - OPERACIONES DE NEGOCIO
   */

  /**
   * ACTUALIZAR PRECIO
   * 
   * Regla de negocio: Solo se puede actualizar si está activo
   * Emite evento para notificar cambio de precio
   */
  public updatePrice(newPrice: Price): void {
    if (!this.props.isActive) {
      throw new Error('Cannot update price of inactive product');
    }

    const oldPrice = this.props.price;
    this.props.price = newPrice;
    this.props.updatedAt = new Date();

    // Emitir evento de cambio de precio
    this.addDomainEvent(new ProductPriceChangedEvent(
      this.id.toString(),
      {
        oldPrice: oldPrice.getValue(),
        newPrice: newPrice.getValue(),
        productName: this.props.name.getValue()
      }
    ));
  }

  /**
   * REDUCIR STOCK
   * 
   * Regla de negocio: No se puede reducir por debajo de 0
   * Emite evento si queda poco stock
   */
  public reduceStock(quantity: number): void {
    if (!this.props.isActive) {
      throw new Error('Cannot reduce stock of inactive product');
    }

    const newStock = this.props.stock.reduce(quantity);
    this.props.stock = newStock;
    this.props.updatedAt = new Date();

    // Emitir evento si stock bajo
    if (newStock.isLow()) {
      this.addDomainEvent(new ProductLowStockEvent(
        this.id.toString(),
        {
          currentStock: newStock.getValue(),
          productName: this.props.name.getValue(),
          sku: this.props.sku
        }
      ));
    }

    // Emitir evento si sin stock
    if (newStock.isEmpty()) {
      this.addDomainEvent(new ProductOutOfStockEvent(
        this.id.toString(),
        {
          productName: this.props.name.getValue(),
          sku: this.props.sku
        }
      ));
    }
  }

  /**
   * AUMENTAR STOCK
   */
  public increaseStock(quantity: number): void {
    const newStock = this.props.stock.increase(quantity);
    this.props.stock = newStock;
    this.props.updatedAt = new Date();

    this.addDomainEvent(new ProductStockIncreasedEvent(
      this.id.toString(),
      {
        addedQuantity: quantity,
        newStock: newStock.getValue(),
        productName: this.props.name.getValue()
      }
    ));
  }

  /**
   * ACTIVAR/DESACTIVAR PRODUCTO
   */
  public activate(): void {
    this.props.isActive = true;
    this.props.updatedAt = new Date();

    this.addDomainEvent(new ProductActivatedEvent(
      this.id.toString(),
      { productName: this.props.name.getValue() }
    ));
  }

  public deactivate(): void {
    this.props.isActive = false;
    this.props.updatedAt = new Date();

    this.addDomainEvent(new ProductDeactivatedEvent(
      this.id.toString(),
      { productName: this.props.name.getValue() }
    ));
  }

  /**
   * BUSINESS QUERIES - CONSULTAS DE NEGOCIO
   */

  public isAvailableForPurchase(): boolean {
    return this.props.isActive && !this.props.stock.isEmpty();
  }

  public canFulfillOrder(quantity: number): boolean {
    return this.isAvailableForPurchase() && this.props.stock.canReduce(quantity);
  }

  public calculateDiscountedPrice(discountPercentage: number): number {
    if (discountPercentage < 0 || discountPercentage > 100) {
      throw new Error('Discount percentage must be between 0 and 100');
    }
    
    const originalPrice = this.props.price.getValue();
    return originalPrice * (1 - discountPercentage / 100);
  }

  /**
   * SEARCH OPTIMIZATION METHODS
   * 
   * Métodos optimizados para búsqueda y indexación
   */
  public getSearchableText(): string {
    return [
      this.props.name.getValue(),
      this.props.description.getValue(),
      ...this.props.tags,
      this.props.sku
    ].join(' ').toLowerCase();
  }

  public getSearchKeywords(): string[] {
    const text = this.getSearchableText();
    // Algoritmo optimizado para extraer keywords
    return text
      .split(/\s+/)
      .filter(word => word.length > 2)
      .map(word => word.replace(/[^\w]/g, ''))
      .filter(word => word.length > 0);
  }

  /**
   * GETTERS - ACCESO CONTROLADO A PROPIEDADES
   */
  get name(): ProductName { return this.props.name; }
  get description(): ProductDescription { return this.props.description; }
  get price(): Price { return this.props.price; }
  get stock(): Stock { return this.props.stock; }
  get categoryId(): CategoryId { return this.props.categoryId; }
  get isActive(): boolean { return this.props.isActive; }
  get createdAt(): Date { return this.props.createdAt; }
  get updatedAt(): Date { return this.props.updatedAt; }
  get tags(): string[] { return [...this.props.tags]; }
  get imageUrls(): string[] { return [...this.props.imageUrls]; }
  get sku(): string { return this.props.sku; }
  get weight(): number | undefined { return this.props.weight; }
  get dimensions(): { length: number; width: number; height: number; } | undefined { 
    return this.props.dimensions ? { ...this.props.dimensions } : undefined; 
  }
}

/**
 * DOMAIN EVENTS - EVENTOS ESPECÍFICOS DEL PRODUCTO
 */

export class ProductCreatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly productData: {
      name: string;
      price: number;
      categoryId: string;
      sku: string;
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductCreated';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.productData,
      occurredAt: this.occurredAt
    };
  }
}

export class ProductPriceChangedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly priceData: {
      oldPrice: number;
      newPrice: number;
      productName: string;
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductPriceChanged';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.priceData,
      occurredAt: this.occurredAt
    };
  }
}

export class ProductLowStockEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly stockData: {
      currentStock: number;
      productName: string;
      sku: string;
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductLowStock';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.stockData,
      occurredAt: this.occurredAt
    };
  }
}

export class ProductOutOfStockEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly stockData: {
      productName: string;
      sku: string;
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductOutOfStock';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.stockData,
      occurredAt: this.occurredAt
    };
  }
}

export class ProductStockIncreasedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly stockData: {
      addedQuantity: number;
      newStock: number;
      productName: string;
    }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductStockIncreased';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.stockData,
      occurredAt: this.occurredAt
    };
  }
}

export class ProductActivatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly productData: { productName: string }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductActivated';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.productData,
      occurredAt: this.occurredAt
    };
  }
}

export class ProductDeactivatedEvent extends DomainEvent {
  constructor(
    aggregateId: string,
    public readonly productData: { productName: string }
  ) {
    super(aggregateId);
  }

  public getEventType(): string {
    return 'ProductDeactivated';
  }

  public getEventData(): any {
    return {
      productId: this.aggregateId,
      ...this.productData,
      occurredAt: this.occurredAt
    };
  }
}