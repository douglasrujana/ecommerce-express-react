/**
 * SELECT COMPONENT - Jony Ive Inspired
 * 
 * Selector elegante con microinteracciones fluidas.
 * Diseño limpio que prioriza la usabilidad y accesibilidad.
 */

import { forwardRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDownIcon, CheckIcon } from '@heroicons/react/24/outline';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

interface SelectProps {
  label?: string;
  error?: string;
  hint?: string;
  placeholder?: string;
  options: SelectOption[];
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  className?: string;
}

// ============================================================================
// SELECT COMPONENT
// ============================================================================

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({
    label,
    error,
    hint,
    placeholder = 'Seleccionar...',
    options,
    value,
    onChange,
    disabled,
    required,
    className,
  }, ref) => {
    const [focused, setFocused] = useState(false);
    const hasError = !!error;
    
    const selectedOption = options.find(opt => opt.value === value);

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
              opacity: focused || value ? 1 : 0.7,
              scale: focused || value ? 1.02 : 1,
            }}
            transition={{ duration: 0.2 }}
            className="block text-sm font-medium text-gray-700"
          >
            {label}
            {required && (
              <span className="text-red-500 ml-1">*</span>
            )}
          </motion.label>
        )}

        {/* Select Container */}
        <div className="relative">
          <motion.select
            ref={ref}
            value={value || ''}
            onChange={(e) => onChange?.(e.target.value)}
            disabled={disabled}
            className={cn(
              // Base styles
              'w-full px-4 py-3 rounded-lg appearance-none',
              'text-sm font-medium text-gray-900',
              'bg-white border border-gray-200',
              'focus:border-gray-400 focus:ring-0 focus:outline-none',
              'hover:border-gray-300',
              'transition-all duration-200 ease-out',
              'disabled:opacity-50 disabled:cursor-not-allowed',
              
              // Error state
              hasError && 'border-red-300 focus:border-red-500 bg-red-50/50',
              
              // Custom className
              className
            )}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            whileFocus={{ scale: 1.01 }}
            transition={{ duration: 0.2 }}
          >
            {placeholder && (
              <option value="" disabled>
                {placeholder}
              </option>
            )}
            {options.map((option) => (
              <option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </option>
            ))}
          </motion.select>

          {/* Chevron Icon */}
          <motion.div
            initial={{ opacity: 0.5 }}
            animate={{ 
              opacity: focused ? 0.8 : 0.5,
              rotate: focused ? 180 : 0,
            }}
            transition={{ duration: 0.2 }}
            className="absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
          >
            <ChevronDownIcon className="h-5 w-5 text-gray-400" />
          </motion.div>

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

        {/* Error/Hint Messages */}
        <AnimatePresence>
          {error ? (
            <motion.div
              initial={{ opacity: 0, y: -10, height: 0 }}
              animate={{ opacity: 1, y: 0, height: 'auto' }}
              exit={{ opacity: 0, y: -10, height: 0 }}
              className="flex items-center gap-2 text-sm text-red-600"
            >
              <span>{error}</span>
            </motion.div>
          ) : hint ? (
            <motion.p
              initial={{ opacity: 0.6 }}
              animate={{ opacity: focused ? 0.8 : 0.6 }}
              className="text-xs text-gray-500"
            >
              {hint}
            </motion.p>
          ) : null}
        </AnimatePresence>
      </motion.div>
    );
  }
);

Select.displayName = 'Select';