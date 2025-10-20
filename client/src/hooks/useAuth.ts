/**
 * UNIFIED AUTH HOOK - Hook de Autenticación Unificado
 * 
 * PROPÓSITO:
 * - Proporcionar una API consistente para autenticación
 * - Funcionar tanto con Clerk como con DevAuthProvider
 * - Abstraer la implementación de autenticación
 */

import { useUser as useClerkUser } from '@clerk/clerk-react';
import { useDevAuth } from '../components/auth/DevAuthProvider';

interface User {
  id: string;
  firstName?: string;
  lastName?: string;
  emailAddresses: Array<{ emailAddress: string }>;
}

interface AuthHook {
  isSignedIn: boolean;
  user: User | null;
  isLoaded: boolean;
}

export const useAuth = (): AuthHook => {
  // Detectar si estamos usando Clerk o DevAuthProvider
  const isUsingClerk = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY && 
    import.meta.env.VITE_CLERK_PUBLISHABLE_KEY !== 'pk_test_demo_key_for_development';

  if (isUsingClerk) {
    // Usar Clerk
    try {
      const { isSignedIn, user, isLoaded } = useClerkUser();
      return {
        isSignedIn: isSignedIn || false,
        user: user ? {
          id: user.id,
          firstName: user.firstName || undefined,
          lastName: user.lastName || undefined,
          emailAddresses: user.emailAddresses || []
        } : null,
        isLoaded: isLoaded || false
      };
    } catch (error) {
      // Fallback si Clerk no está disponible
      console.warn('Clerk not available, falling back to DevAuth');
    }
  }

  // Usar DevAuthProvider
  try {
    const { isSignedIn, user } = useDevAuth();
    return {
      isSignedIn,
      user,
      isLoaded: true // DevAuth siempre está "loaded"
    };
  } catch (error) {
    // Fallback final
    return {
      isSignedIn: false,
      user: null,
      isLoaded: true
    };
  }
};