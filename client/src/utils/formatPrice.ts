/**
 * PRICE FORMATTING UTILITIES
 * 
 * PROPÓSITO:
 * - Funciones para formatear precios de manera consistente
 * - Soporte para diferentes monedas y locales
 * - Utilidades para cálculos de precios
 * 
 * CASOS DE USO:
 * - Mostrar precios en componentes
 * - Formatear totales del carrito
 * - Cálculos de descuentos
 */

// Default currency configuration
const DEFAULT_CURRENCY = 'USD';
const DEFAULT_LOCALE = 'en-US';

/**
 * FORMAT PRICE
 * 
 * Formatea un precio numérico a string con formato de moneda
 */
export const formatPrice = (
  price: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  } catch (error) {
    // Fallback if Intl is not supported or currency is invalid
    return `$${price.toFixed(2)}`;
  }
};

/**
 * FORMAT PRICE COMPACT
 * 
 * Formatea precios grandes de forma compacta (ej: $1.2K, $1.5M)
 */
export const formatPriceCompact = (
  price: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(price);
  } catch (error) {
    // Fallback for compact notation
    if (price >= 1000000) {
      return `$${(price / 1000000).toFixed(1)}M`;
    } else if (price >= 1000) {
      return `$${(price / 1000).toFixed(1)}K`;
    }
    return `$${price.toFixed(2)}`;
  }
};

/**
 * CALCULATE DISCOUNT PERCENTAGE
 * 
 * Calcula el porcentaje de descuento entre dos precios
 */
export const calculateDiscountPercentage = (
  originalPrice: number,
  discountedPrice: number
): number => {
  if (originalPrice <= 0 || discountedPrice < 0) return 0;
  if (discountedPrice >= originalPrice) return 0;
  
  return Math.round(((originalPrice - discountedPrice) / originalPrice) * 100);
};

/**
 * CALCULATE DISCOUNT AMOUNT
 * 
 * Calcula el monto de descuento
 */
export const calculateDiscountAmount = (
  originalPrice: number,
  discountedPrice: number
): number => {
  if (originalPrice <= 0 || discountedPrice < 0) return 0;
  if (discountedPrice >= originalPrice) return 0;
  
  return originalPrice - discountedPrice;
};

/**
 * APPLY DISCOUNT PERCENTAGE
 * 
 * Aplica un porcentaje de descuento a un precio
 */
export const applyDiscountPercentage = (
  price: number,
  discountPercentage: number
): number => {
  if (price <= 0 || discountPercentage <= 0) return price;
  if (discountPercentage >= 100) return 0;
  
  return price * (1 - discountPercentage / 100);
};

/**
 * CALCULATE TAX
 * 
 * Calcula el impuesto sobre un precio
 */
export const calculateTax = (
  price: number,
  taxRate: number
): number => {
  if (price <= 0 || taxRate <= 0) return 0;
  
  return price * (taxRate / 100);
};

/**
 * CALCULATE TOTAL WITH TAX
 * 
 * Calcula el total incluyendo impuestos
 */
export const calculateTotalWithTax = (
  price: number,
  taxRate: number
): number => {
  return price + calculateTax(price, taxRate);
};

/**
 * PARSE PRICE FROM STRING
 * 
 * Extrae un número de precio desde un string formateado
 */
export const parsePriceFromString = (priceString: string): number => {
  // Remove currency symbols, commas, and spaces
  const cleanString = priceString.replace(/[$,\s]/g, '');
  const parsed = parseFloat(cleanString);
  
  return isNaN(parsed) ? 0 : parsed;
};

/**
 * IS VALID PRICE
 * 
 * Valida si un precio es válido
 */
export const isValidPrice = (price: number): boolean => {
  return typeof price === 'number' && 
         !isNaN(price) && 
         isFinite(price) && 
         price >= 0;
};

/**
 * ROUND PRICE
 * 
 * Redondea un precio a 2 decimales
 */
export const roundPrice = (price: number): number => {
  return Math.round(price * 100) / 100;
};

/**
 * PRICE RANGE FORMATTER
 * 
 * Formatea un rango de precios
 */
export const formatPriceRange = (
  minPrice: number,
  maxPrice: number,
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE
): string => {
  if (minPrice === maxPrice) {
    return formatPrice(minPrice, currency, locale);
  }
  
  return `${formatPrice(minPrice, currency, locale)} - ${formatPrice(maxPrice, currency, locale)}`;
};

/**
 * CURRENCY SYMBOL
 * 
 * Obtiene el símbolo de una moneda
 */
export const getCurrencySymbol = (
  currency: string = DEFAULT_CURRENCY,
  locale: string = DEFAULT_LOCALE
): string => {
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(0).replace(/\d/g, '').trim();
  } catch (error) {
    return '$'; // Fallback
  }
};