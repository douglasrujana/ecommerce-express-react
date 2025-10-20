/**
 * CLASS NAME UTILITY - Tailwind CSS Helper
 * 
 * Utilidad para combinar clases de Tailwind CSS de forma inteligente.
 * Evita conflictos y duplicados en clases condicionales.
 */

import { type ClassValue, clsx } from 'clsx';

/**
 * Combina clases de CSS de forma inteligente
 * Maneja arrays, objetos condicionales y strings
 */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/**
 * Variantes de utilidad para componentes
 */
export const variants = {
  // Tamaños estándar
  size: {
    xs: 'text-xs',
    sm: 'text-sm', 
    md: 'text-base',
    lg: 'text-lg',
    xl: 'text-xl',
  },
  
  // Espaciado consistente
  spacing: {
    xs: 'p-1',
    sm: 'p-2',
    md: 'p-4',
    lg: 'p-6',
    xl: 'p-8',
  },
  
  // Bordes redondeados
  radius: {
    none: 'rounded-none',
    sm: 'rounded-sm',
    md: 'rounded-md',
    lg: 'rounded-lg',
    xl: 'rounded-xl',
    full: 'rounded-full',
  },
  
  // Sombras sutiles
  shadow: {
    none: 'shadow-none',
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
  },
};