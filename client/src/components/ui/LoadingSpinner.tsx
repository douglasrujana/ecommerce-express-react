/**
 * LOADING SPINNER COMPONENT - Indicador de Carga Optimizado
 * 
 * PROPÓSITO:
 * - Indicador visual de estados de carga
 * - Múltiples variantes para diferentes contextos
 * - Animaciones suaves y accesibles
 * - Configuración flexible de tamaño y color
 * 
 * PATRONES IMPLEMENTADOS:
 * - Strategy Pattern: Diferentes tipos de spinners
 * - Factory Pattern: Creación de variantes
 * - Composite Pattern: Combinación con texto y overlays
 * 
 * ALGORITMOS DE ANIMACIÓN:
 * - CSS keyframes optimizadas para 60fps
 * - Transform-based animations (GPU accelerated)
 * - Reduced motion support para accesibilidad
 */

import React from 'react';

/**
 * SPINNER CONFIGURATION TYPES
 */
type SpinnerSize = 'small' | 'medium' | 'large' | 'xlarge';
type SpinnerVariant = 'default' | 'dots' | 'pulse' | 'bars' | 'ring';
type SpinnerColor = 'blue' | 'gray' | 'white' | 'green' | 'red' | 'yellow';

interface LoadingSpinnerProps {
  size?: SpinnerSize;
  variant?: SpinnerVariant;
  color?: SpinnerColor;
  text?: string;
  overlay?: boolean;
  className?: string;
}

/**
 * SIZE MAPPING ALGORITHM
 * 
 * Mapea tamaños semánticos a valores CSS
 * Complexity: O(1)
 */
const getSizeClasses = (size: SpinnerSize): string => {
  const sizeMap: Record<SpinnerSize, string> = {
    small: 'w-4 h-4',
    medium: 'w-6 h-6',
    large: 'w-8 h-8',
    xlarge: 'w-12 h-12'
  };
  return sizeMap[size];
};

/**
 * COLOR MAPPING ALGORITHM
 * 
 * Mapea colores semánticos a clases Tailwind
 * Complexity: O(1)
 */
const getColorClasses = (color: SpinnerColor): string => {
  const colorMap: Record<SpinnerColor, string> = {
    blue: 'text-blue-600',
    gray: 'text-gray-600',
    white: 'text-white',
    green: 'text-green-600',
    red: 'text-red-600',
    yellow: 'text-yellow-600'
  };
  return colorMap[color];
};

/**
 * DEFAULT SPINNER VARIANT
 * 
 * Spinner circular clásico con animación suave
 */
const DefaultSpinner: React.FC<{ size: SpinnerSize; color: SpinnerColor; className?: string }> = ({ 
  size, 
  color, 
  className = '' 
}) => (
  <div
    className={`
      ${getSizeClasses(size)} 
      ${getColorClasses(color)} 
      ${className}
      animate-spin
    `}
    role="status"
    aria-label="Cargando"
  >
    <svg 
      className="w-full h-full" 
      fill="none" 
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
      />
    </svg>
  </div>
);

/**
 * DOTS SPINNER VARIANT
 * 
 * Tres puntos con animación secuencial
 */
const DotsSpinner: React.FC<{ size: SpinnerSize; color: SpinnerColor; className?: string }> = ({ 
  size, 
  color, 
  className = '' 
}) => {
  const dotSize = size === 'small' ? 'w-1 h-1' : 
                  size === 'medium' ? 'w-1.5 h-1.5' : 
                  size === 'large' ? 'w-2 h-2' : 'w-3 h-3';

  return (
    <div className={`flex space-x-1 ${className}`} role="status" aria-label="Cargando">
      {[0, 1, 2].map((index) => (
        <div
          key={index}
          className={`
            ${dotSize} 
            ${getColorClasses(color)} 
            bg-current 
            rounded-full 
            animate-pulse
          `}
          style={{
            animationDelay: `${index * 0.2}s`,
            animationDuration: '1s'
          }}
        />
      ))}
    </div>
  );
};

/**
 * PULSE SPINNER VARIANT
 * 
 * Círculo con efecto de pulso
 */
const PulseSpinner: React.FC<{ size: SpinnerSize; color: SpinnerColor; className?: string }> = ({ 
  size, 
  color, 
  className = '' 
}) => (
  <div
    className={`
      ${getSizeClasses(size)} 
      ${getColorClasses(color)} 
      ${className}
      bg-current 
      rounded-full 
      animate-pulse
    `}
    role="status"
    aria-label="Cargando"
  />
);

/**
 * BARS SPINNER VARIANT
 * 
 * Barras verticales con animación secuencial
 */
const BarsSpinner: React.FC<{ size: SpinnerSize; color: SpinnerColor; className?: string }> = ({ 
  size, 
  color, 
  className = '' 
}) => {
  const barHeight = size === 'small' ? 'h-4' : 
                    size === 'medium' ? 'h-6' : 
                    size === 'large' ? 'h-8' : 'h-12';

  return (
    <div className={`flex items-end space-x-1 ${className}`} role="status" aria-label="Cargando">
      {[0, 1, 2, 3].map((index) => (
        <div
          key={index}
          className={`
            w-1 
            ${barHeight} 
            ${getColorClasses(color)} 
            bg-current 
            animate-pulse
          `}
          style={{
            animationDelay: `${index * 0.15}s`,
            animationDuration: '1.2s'
          }}
        />
      ))}
    </div>
  );
};

/**
 * RING SPINNER VARIANT
 * 
 * Anillo con segmento rotatorio
 */
const RingSpinner: React.FC<{ size: SpinnerSize; color: SpinnerColor; className?: string }> = ({ 
  size, 
  color, 
  className = '' 
}) => (
  <div
    className={`
      ${getSizeClasses(size)} 
      ${getColorClasses(color)} 
      ${className}
      border-2 
      border-current 
      border-t-transparent 
      rounded-full 
      animate-spin
    `}
    role="status"
    aria-label="Cargando"
  />
);

/**
 * SPINNER FACTORY
 * 
 * Factory Pattern para crear diferentes variantes
 * Complexity: O(1)
 */
const SpinnerFactory: React.FC<{
  variant: SpinnerVariant;
  size: SpinnerSize;
  color: SpinnerColor;
  className?: string;
}> = ({ variant, size, color, className }) => {
  switch (variant) {
    case 'dots':
      return <DotsSpinner size={size} color={color} className={className} />;
    case 'pulse':
      return <PulseSpinner size={size} color={color} className={className} />;
    case 'bars':
      return <BarsSpinner size={size} color={color} className={className} />;
    case 'ring':
      return <RingSpinner size={size} color={color} className={className} />;
    case 'default':
    default:
      return <DefaultSpinner size={size} color={color} className={className} />;
  }
};

/**
 * LOADING SPINNER - Componente Principal
 * 
 * FEATURES:
 * - Múltiples variantes de animación
 * - Soporte para overlay de pantalla completa
 * - Texto opcional con el spinner
 * - Accesibilidad completa (ARIA, reduced motion)
 * - Configuración flexible de apariencia
 */
const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'medium',
  variant = 'default',
  color = 'blue',
  text,
  overlay = false,
  className = ''
}) => {
  /**
   * ACCESSIBILITY: Reduced Motion Support
   * 
   * Respeta las preferencias de accesibilidad del usuario
   */
  const reducedMotionClass = 'motion-reduce:animate-none';

  /**
   * SPINNER CONTENT
   * 
   * Contenido principal del spinner con texto opcional
   */
  const spinnerContent = (
    <div className={`flex flex-col items-center space-y-2 ${reducedMotionClass}`}>
      <SpinnerFactory 
        variant={variant} 
        size={size} 
        color={color} 
        className={className}
      />
      
      {text && (
        <p className={`text-sm ${getColorClasses(color)} animate-pulse`}>
          {text}
        </p>
      )}
    </div>
  );

  /**
   * OVERLAY MODE
   * 
   * Spinner con overlay de pantalla completa
   */
  if (overlay) {
    return (
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        role="dialog"
        aria-modal="true"
        aria-label="Cargando contenido"
      >
        <div className="bg-white rounded-lg p-6 shadow-xl">
          {spinnerContent}
        </div>
      </div>
    );
  }

  /**
   * INLINE MODE
   * 
   * Spinner inline para uso en componentes
   */
  return spinnerContent;
};

export default LoadingSpinner;

/**
 * USAGE EXAMPLES:
 * 
 * // Basic spinner
 * <LoadingSpinner />
 * 
 * // Large blue spinner with text
 * <LoadingSpinner size="large" color="blue" text="Cargando productos..." />
 * 
 * // Dots variant for subtle loading
 * <LoadingSpinner variant="dots" size="small" />
 * 
 * // Full screen overlay
 * <LoadingSpinner overlay text="Procesando pedido..." />
 * 
 * // Custom styling
 * <LoadingSpinner className="my-4" color="green" variant="pulse" />
 */

/**
 * PERFORMANCE CONSIDERATIONS:
 * 
 * 1. ANIMATIONS:
 *    - CSS-based animations (no JavaScript)
 *    - GPU-accelerated transforms
 *    - 60fps smooth animations
 *    - Reduced motion support
 * 
 * 2. MEMORY USAGE:
 *    - Lightweight SVG icons
 *    - Minimal DOM elements
 *    - No heavy dependencies
 * 
 * 3. ACCESSIBILITY:
 *    - ARIA labels and roles
 *    - Screen reader support
 *    - Reduced motion preferences
 *    - Semantic HTML structure
 * 
 * 4. CUSTOMIZATION:
 *    - Flexible prop system
 *    - Tailwind CSS integration
 *    - Multiple variants
 *    - Consistent API
 */