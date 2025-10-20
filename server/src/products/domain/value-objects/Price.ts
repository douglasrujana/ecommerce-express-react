/**
 * PRICE VALUE OBJECT - Domain Layer
 * 
 * PROPÓSITO:
 * - Encapsula la lógica de precios monetarios
 * - Garantiza que solo existan precios válidos
 * - Implementa operaciones matemáticas seguras
 * - Maneja diferentes monedas y precisión decimal
 * 
 * PATRONES APLICADOS:
 * - Value Object Pattern (DDD)
 * - Money Pattern (Fowler)
 * - Immutable Object Pattern
 * 
 * ALGORITMOS ESPECIALIZADOS:
 * - Aritmética decimal precisa (evita errores de punto flotante)
 * - Validación de rangos monetarios
 * - Conversión de monedas
 */

import { ValueObject, DomainValidationError, ValidationUtils } from '../../../shared/domain/ValueObject.js';

interface PriceProps {
  amount: number;
  currency: string;
}

export class Price extends ValueObject<PriceProps> {
  // Constantes para validación
  private static readonly MIN_PRICE = 0;
  private static readonly MAX_PRICE = 999999.99;
  private static readonly SUPPORTED_CURRENCIES = ['USD', 'EUR', 'GBP', 'CAD', 'MXN'];
  private static readonly DECIMAL_PLACES = 2;

  private constructor(props: PriceProps) {
    super(props);
  }

  /**
   * FACTORY METHODS
   */
  public static create(amount: number, currency: string = 'USD'): Price {
    return new Price({ amount, currency: currency.toUpperCase() });
  }

  public static fromCents(cents: number, currency: string = 'USD'): Price {
    return new Price({ 
      amount: Price.centsToAmount(cents), 
      currency: currency.toUpperCase() 
    });
  }

  public static zero(currency: string = 'USD'): Price {
    return new Price({ amount: 0, currency: currency.toUpperCase() });
  }

  /**
   * VALIDATION - ALGORITMO ESPECIALIZADO
   * 
   * Valida que el precio sea monetariamente válido
   */
  protected validate(props: PriceProps): void {
    // Validar amount
    if (!ValidationUtils.isValidPrice(props.amount)) {
      throw new DomainValidationError('Price amount must be a valid positive number');
    }

    if (props.amount < Price.MIN_PRICE) {
      throw new DomainValidationError(`Price cannot be less than ${Price.MIN_PRICE}`);
    }

    if (props.amount > Price.MAX_PRICE) {
      throw new DomainValidationError(`Price cannot be greater than ${Price.MAX_PRICE}`);
    }

    // Validar precisión decimal (máximo 2 decimales)
    if (!Price.hasValidDecimalPlaces(props.amount)) {
      throw new DomainValidationError(`Price must have at most ${Price.DECIMAL_PLACES} decimal places`);
    }

    // Validar currency
    if (!props.currency || typeof props.currency !== 'string') {
      throw new DomainValidationError('Currency is required and must be a string');
    }

    if (!Price.SUPPORTED_CURRENCIES.includes(props.currency)) {
      throw new DomainValidationError(
        `Currency ${props.currency} is not supported. Supported currencies: ${Price.SUPPORTED_CURRENCIES.join(', ')}`
      );
    }
  }

  /**
   * ALGORITMOS DE VALIDACIÓN ESPECIALIZADOS
   */
  private static hasValidDecimalPlaces(amount: number): boolean {
    // Algoritmo para verificar decimales sin errores de punto flotante
    const factor = Math.pow(10, Price.DECIMAL_PLACES);
    return Math.round(amount * factor) === amount * factor;
  }

  private static centsToAmount(cents: number): number {
    // Conversión precisa de centavos a amount
    return Math.round(cents) / 100;
  }

  private static amountToCents(amount: number): number {
    // Conversión precisa de amount a centavos
    return Math.round(amount * 100);
  }

  /**
   * BUSINESS OPERATIONS - OPERACIONES MONETARIAS SEGURAS
   */

  /**
   * SUMA DE PRECIOS
   * 
   * Algoritmo que evita errores de punto flotante
   */
  public add(other: Price): Price {
    this.ensureSameCurrency(other);
    
    // Usar centavos para evitar errores de punto flotante
    const thisCents = Price.amountToCents(this.props.amount);
    const otherCents = Price.amountToCents(other.props.amount);
    const resultCents = thisCents + otherCents;
    
    return Price.fromCents(resultCents, this.props.currency);
  }

  /**
   * RESTA DE PRECIOS
   */
  public subtract(other: Price): Price {
    this.ensureSameCurrency(other);
    
    const thisCents = Price.amountToCents(this.props.amount);
    const otherCents = Price.amountToCents(other.props.amount);
    const resultCents = thisCents - otherCents;
    
    if (resultCents < 0) {
      throw new DomainValidationError('Result of subtraction cannot be negative');
    }
    
    return Price.fromCents(resultCents, this.props.currency);
  }

  /**
   * MULTIPLICACIÓN POR ESCALAR
   */
  public multiply(factor: number): Price {
    if (factor < 0) {
      throw new DomainValidationError('Multiplication factor cannot be negative');
    }
    
    const thisCents = Price.amountToCents(this.props.amount);
    const resultCents = Math.round(thisCents * factor);
    
    return Price.fromCents(resultCents, this.props.currency);
  }

  /**
   * APLICAR DESCUENTO
   */
  public applyDiscount(percentage: number): Price {
    if (percentage < 0 || percentage > 100) {
      throw new DomainValidationError('Discount percentage must be between 0 and 100');
    }
    
    const discountFactor = (100 - percentage) / 100;
    return this.multiply(discountFactor);
  }

  /**
   * APLICAR IMPUESTO
   */
  public applyTax(taxRate: number): Price {
    if (taxRate < 0) {
      throw new DomainValidationError('Tax rate cannot be negative');
    }
    
    const taxFactor = 1 + (taxRate / 100);
    return this.multiply(taxFactor);
  }

  /**
   * COMPARACIONES MONETARIAS
   */
  public isGreaterThan(other: Price): boolean {
    this.ensureSameCurrency(other);
    return this.props.amount > other.props.amount;
  }

  public isLessThan(other: Price): boolean {
    this.ensureSameCurrency(other);
    return this.props.amount < other.props.amount;
  }

  public isEqualTo(other: Price): boolean {
    return this.equals(other);
  }

  public isZero(): boolean {
    return this.props.amount === 0;
  }

  public isPositive(): boolean {
    return this.props.amount > 0;
  }

  /**
   * CONVERSIÓN DE MONEDAS
   * 
   * Algoritmo básico - en producción usar servicio externo
   */
  public convertTo(targetCurrency: string, exchangeRate: number): Price {
    if (exchangeRate <= 0) {
      throw new DomainValidationError('Exchange rate must be positive');
    }
    
    if (!Price.SUPPORTED_CURRENCIES.includes(targetCurrency.toUpperCase())) {
      throw new DomainValidationError(`Target currency ${targetCurrency} is not supported`);
    }
    
    const convertedAmount = this.props.amount * exchangeRate;
    return Price.create(convertedAmount, targetCurrency);
  }

  /**
   * FORMATEO PARA DISPLAY
   */
  public format(): string {
    const formatter = new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: this.props.currency,
      minimumFractionDigits: Price.DECIMAL_PLACES,
      maximumFractionDigits: Price.DECIMAL_PLACES
    });
    
    return formatter.format(this.props.amount);
  }

  public formatCompact(): string {
    if (this.props.amount >= 1000000) {
      return `${this.props.currency} ${(this.props.amount / 1000000).toFixed(1)}M`;
    }
    if (this.props.amount >= 1000) {
      return `${this.props.currency} ${(this.props.amount / 1000).toFixed(1)}K`;
    }
    return this.format();
  }

  /**
   * UTILITY METHODS
   */
  private ensureSameCurrency(other: Price): void {
    if (this.props.currency !== other.props.currency) {
      throw new DomainValidationError(
        `Cannot perform operation on different currencies: ${this.props.currency} and ${other.props.currency}`
      );
    }
  }

  /**
   * GETTERS
   */
  public getValue(): number {
    return this.props.amount;
  }

  public getCurrency(): string {
    return this.props.currency;
  }

  public getCents(): number {
    return Price.amountToCents(this.props.amount);
  }

  /**
   * STATIC UTILITIES
   */
  public static getSupportedCurrencies(): string[] {
    return [...Price.SUPPORTED_CURRENCIES];
  }

  public static getMaxPrice(): number {
    return Price.MAX_PRICE;
  }

  public static getMinPrice(): number {
    return Price.MIN_PRICE;
  }

  /**
   * ALGORITMO DE COMPARACIÓN PARA SORTING
   */
  public static compare(a: Price, b: Price): number {
    a.ensureSameCurrency(b);
    
    if (a.props.amount < b.props.amount) return -1;
    if (a.props.amount > b.props.amount) return 1;
    return 0;
  }

  /**
   * ALGORITMO PARA CALCULAR PRECIO PROMEDIO
   */
  public static average(prices: Price[]): Price {
    if (prices.length === 0) {
      throw new DomainValidationError('Cannot calculate average of empty price array');
    }

    // Verificar que todas las monedas sean iguales
    const currency = prices[0].getCurrency();
    for (const price of prices) {
      if (price.getCurrency() !== currency) {
        throw new DomainValidationError('All prices must have the same currency for average calculation');
      }
    }

    // Calcular promedio usando centavos para precisión
    const totalCents = prices.reduce((sum, price) => sum + price.getCents(), 0);
    const averageCents = Math.round(totalCents / prices.length);
    
    return Price.fromCents(averageCents, currency);
  }

  /**
   * ALGORITMO PARA ENCONTRAR PRECIO MEDIANO
   */
  public static median(prices: Price[]): Price {
    if (prices.length === 0) {
      throw new DomainValidationError('Cannot calculate median of empty price array');
    }

    // Verificar moneda uniforme
    const currency = prices[0].getCurrency();
    for (const price of prices) {
      if (price.getCurrency() !== currency) {
        throw new DomainValidationError('All prices must have the same currency for median calculation');
      }
    }

    // Ordenar precios
    const sortedPrices = [...prices].sort(Price.compare);
    const middle = Math.floor(sortedPrices.length / 2);

    if (sortedPrices.length % 2 === 0) {
      // Par: promedio de los dos del medio
      return Price.average([sortedPrices[middle - 1], sortedPrices[middle]]);
    } else {
      // Impar: el del medio
      return sortedPrices[middle];
    }
  }
}