/**
 * TOAST HOOK - Notificaciones Elegantes
 * 
 * Hook para mostrar notificaciones toast con diseño Jony Ive.
 * Feedback visual sutil y no intrusivo.
 */

import { useCallback } from 'react';
import toast from 'react-hot-toast';

// ============================================================================
// TYPES
// ============================================================================

interface ToastOptions {
  type: 'success' | 'error' | 'warning' | 'info';
  title?: string;
  message: string;
  duration?: number;
  action?: {
    label: string;
    onClick: () => void;
  };
}

// ============================================================================
// TOAST HOOK
// ============================================================================

export function useToast() {
  const showToast = useCallback((options: ToastOptions) => {
    const { type, title, message, duration = 4000, action } = options;

    const toastContent = (
      <div className="flex items-start gap-3 p-1">
        {/* Icon */}
        <div className={`flex-shrink-0 mt-0.5 ${getIconColor(type)}`}>
          {getIcon(type)}
        </div>
        
        {/* Content */}
        <div className="flex-1 min-w-0">
          {title && (
            <p className="text-sm font-semibold text-gray-900 mb-1">
              {title}
            </p>
          )}
          <p className="text-sm text-gray-700">
            {message}
          </p>
          
          {/* Action Button */}
          {action && (
            <button
              onClick={action.onClick}
              className="mt-2 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors"
            >
              {action.label}
            </button>
          )}
        </div>
      </div>
    );

    // Show toast with custom styling
    toast.custom(toastContent, {
      duration,
      style: {
        background: 'white',
        border: '1px solid #f3f4f6',
        borderRadius: '12px',
        boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
        padding: '16px',
        maxWidth: '400px',
      },
    });
  }, []);

  const showSuccess = useCallback((message: string, title?: string) => {
    showToast({ type: 'success', title, message });
  }, [showToast]);

  const showError = useCallback((message: string, title?: string) => {
    showToast({ type: 'error', title, message });
  }, [showToast]);

  const showWarning = useCallback((message: string, title?: string) => {
    showToast({ type: 'warning', title, message });
  }, [showToast]);

  const showInfo = useCallback((message: string, title?: string) => {
    showToast({ type: 'info', title, message });
  }, [showToast]);

  return {
    showToast,
    showSuccess,
    showError,
    showWarning,
    showInfo,
  };
}

// ============================================================================
// HELPER FUNCTIONS
// ============================================================================

function getIcon(type: ToastOptions['type']) {
  const iconClass = "h-5 w-5";
  
  switch (type) {
    case 'success':
      return (
        <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
        </svg>
      );
    case 'error':
      return (
        <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
        </svg>
      );
    case 'warning':
      return (
        <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      );
    case 'info':
      return (
        <svg className={iconClass} fill="currentColor" viewBox="0 0 20 20">
          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
        </svg>
      );
    default:
      return null;
  }
}

function getIconColor(type: ToastOptions['type']) {
  switch (type) {
    case 'success':
      return 'text-green-500';
    case 'error':
      return 'text-red-500';
    case 'warning':
      return 'text-yellow-500';
    case 'info':
      return 'text-blue-500';
    default:
      return 'text-gray-500';
  }
}
</content>
</file>