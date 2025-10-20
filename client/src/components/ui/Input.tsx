/**
 * INPUT COMPONENT - Jony Ive Inspired
 * 
 * Campo de entrada elegante con microinteracciones sutiles.
 * Diseño limpio que enfatiza la claridad y usabilidad.
 */

import { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ExclamationCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';
import { InputProps } from './types';
import { cn } from '../../utils/cn';

// ============================================================================
// INPUT VARIANTS & STYLES
// ============================================================================

const inputVariants = {
  // Default - Elegante y minimalista
  default: [
    'bg-white border border-gray-200',
    'focus:border-gray-400 focus:ring-0',
    'hover:border-gray-300',
  ],
  
  // Filled - Fondo sutil para mejor contraste
  filled: [
    'bg-gray-50 border border-transparent',
    'focus:bg-white focus:border-gray-400 focus:ring-0',
    'hover:bg-gray-100',
  ],
  
  // Outlined - Solo bordes, muy minimalista
  outlined: [
    'bg-transparent border border-gray-300',
    'focus:border-gray-600 focus:ring-0',
    'hover:border-gray-400',
  ],
};

const inputStates = {
  error: [
    'border-red-300 focus:border-red-500',
    'bg-red-50/50',
  ],
  success: [
    'border-green-300 focus:border-green-500',
    'bg-green-50/50',
  ],
};

// ============================================================================
// INPUT COMPONENT
// ============================================================================

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({
    label,
    error,
    hint,
    icon,
    iconPosition = 'left',
    variant = 'default',
    type = 'text',
    className,
    ...props
  }, ref) => {
    const [focused, setFocused] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    
    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;
    const hasError = !!error;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        {/* Label */}
        {label && (
          <motion.label
            initial={{ opacity: 0.7 }}
            animate={{ 
              opacity: focused || props.value ? 1 : 0.7,
              scale: focused || props.value ? 1.02 : 1,
            }}
            transition={{ duration: 0.2 }}
            className="block text-sm font-medium text-gray-700"
          >
            {label}
            {props.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </motion.label>
        )}

        {/* Input Container */}
        <div className="relative">
          {/* Left Icon */}
          {icon && iconPosition === 'left' && (
            <motion.div
              initial={{ opacity: 0.5 }}
              animate={{ 
                opacity: focused ? 0.8 : 0.5,
                scale: focused ? 1.1 : 1,
              }}
              transition={{ duration: 0.2 }}
              className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"
            >
              {icon}
            </motion.div>
          )}

          {/* Input Field */}
          <motion.input
            ref={ref}
            type={inputType}
            className={cn(
              // Base styles - Jony Ive minimalismo
              'w-full px-4 py-3 rounded-lg',
              'text-sm font-medium text-gray-900 placeholder-gray-400',
              'transition-all duration-200 ease-out',
              'focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              
              // Variant styles
              inputVariants[variant],
              
              // State styles
              hasError && inputStates.error,
              
              // Icon padding
              icon && iconPosition === 'left' && 'pl-10',
              icon && iconPosition === 'right' && 'pr-10',
              isPassword && 'pr-10',
              
              // Custom className
              className
            )}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
            {...props}
          />

          {/* Right Icon or Password Toggle */}
          {(icon && iconPosition === 'right') || isPassword ? (
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
              {isPassword ? (
                <motion.button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </motion.button>
              ) : (
                <motion.div
                  initial={{ opacity: 0.5 }}
                  animate={{ 
                    opacity: focused ? 0.8 : 0.5,
                    scale: focused ? 1.1 : 1,
                  }}
                  transition={{ duration: 0.2 }}
                  className="text-gray-400"
                >
                  {icon}
                </motion.div>
              )}
            </div>
          ) : null}

          {/* Focus Ring */}
          <AnimatePresence>
            {focused && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 rounded-lg ring-2 ring-blue-500/20 pointer-events-none"
              />
            )}
          </AnimatePresence>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="flex items-center gap-2 text-sm text-red-600"
            >
              <ExclamationCircleIcon className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hint */}
        {hint && !error && (
          <motion.p
            initial={{ opacity: 0.6 }}
            animate={{ opacity: focused ? 0.8 : 0.6 }}
            className="text-xs text-gray-500"
          >
            {hint}
          </motion.p>
        )}
      </motion.div>
    );
  }
);

Input.displayName = 'Input';

// ============================================================================
// TEXTAREA COMPONENT
// ============================================================================

interface TextareaProps extends Omit<InputProps, 'type'> {
  rows?: number;
  resize?: boolean;
}

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({
    label,
    error,
    hint,
    variant = 'default',
    rows = 4,
    resize = true,
    className,
    ...props
  }, ref) => {
    const [focused, setFocused] = useState(false);
    const hasError = !!error;
    
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="space-y-1"
      >
        {/* Label */}
        {label && (
          <motion.label
            initial={{ opacity: 0.7 }}
            animate={{ 
              opacity: focused || props.value ? 1 : 0.7,
              scale: focused || props.value ? 1.02 : 1,
            }}
            transition={{ duration: 0.2 }}
            className="block text-sm font-medium text-gray-700"
          >
            {label}
            {props.required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </motion.label>
        )}

        {/* Textarea Container */}
        <div className="relative">
          <motion.textarea
            ref={ref}
            rows={rows}
            className={cn(
              // Base styles
              'w-full px-4 py-3 rounded-lg',
              'text-sm font-medium text-gray-900 placeholder-gray-400',
              'transition-all duration-200 ease-out',
              'focus:outline-none',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              
              // Resize
              resize ? 'resize-y' : 'resize-none',
              
              // Variant styles
              inputVariants[variant],
              
              // State styles
              hasError && inputStates.error,
              
              // Custom className
              className
            )}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
            {...props}
          />

          {/* Focus Ring */}
          <AnimatePresence>
            {focused && (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="absolute inset-0 rounded-lg ring-2 ring-blue-500/20 pointer-events-none"
              />
            )}
          </AnimatePresence>
        </div>

        {/* Error Message */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="flex items-center gap-2 text-sm text-red-600"
            >
              <ExclamationCircleIcon className="h-4 w-4 flex-shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hint */}
        {hint && !error && (
          <motion.p
            initial={{ opacity: 0.6 }}
            animate={{ opacity: focused ? 0.8 : 0.6 }}
            className="text-xs text-gray-500"
          >
            {hint}
          </motion.p>
        )}
      </motion.div>
    );
  }
);

Textarea.displayName = 'Textarea';