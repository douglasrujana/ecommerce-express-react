/**
 * UNIFIED AUTH COMPONENTS - Componentes de Autenticación Unificados
 * 
 * PROPÓSITO:
 * - Proporcionar componentes que funcionen con Clerk y DevAuthProvider
 * - API consistente independiente del proveedor de autenticación
 * - Facilitar la migración entre sistemas de autenticación
 */

import React, { ReactNode } from 'react';
import { UserButton as ClerkUserButton, SignedIn as ClerkSignedIn, SignedOut as ClerkSignedOut } from '@clerk/clerk-react';
import { SignedIn as DevSignedIn, SignedOut as DevSignedOut, useDevAuth } from './DevAuthProvider';
import { useAuth } from '../../hooks/useAuth';

interface AuthComponentProps {
  children: ReactNode;
}

// Detectar si estamos usando Clerk
const isUsingClerk = () => {
  const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  return clerkKey && 
    clerkKey !== 'pk_test_demo_key_for_development' && 
    clerkKey !== 'pk_test_your_clerk_key_here' &&
    clerkKey.startsWith('pk_');
};

/**
 * SIGNED IN COMPONENT
 * 
 * Renderiza children solo si el usuario está autenticado
 */
export const SignedIn: React.FC<AuthComponentProps> = ({ children }) => {
  if (isUsingClerk()) {
    return <ClerkSignedIn>{children}</ClerkSignedIn>;
  } else {
    return <DevSignedIn>{children}</DevSignedIn>;
  }
};

/**
 * SIGNED OUT COMPONENT
 * 
 * Renderiza children solo si el usuario NO está autenticado
 */
export const SignedOut: React.FC<AuthComponentProps> = ({ children }) => {
  if (isUsingClerk()) {
    return <ClerkSignedOut>{children}</ClerkSignedOut>;
  } else {
    return <DevSignedOut>{children}</DevSignedOut>;
  }
};

/**
 * USER BUTTON COMPONENT
 * 
 * Botón de usuario que funciona con ambos sistemas
 */
export const UserButton: React.FC<{ appearance?: any }> = ({ appearance }) => {
  if (isUsingClerk()) {
    return <ClerkUserButton appearance={appearance} />;
  } else {
    // Implementación personalizada para DevAuth
    const { user, signOut } = useDevAuth();
    
    return (
      <div className="relative group">
        <button className="flex items-center space-x-2 p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors">
          <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
            {user?.firstName?.charAt(0) || 'U'}
          </div>
        </button>
        
        {/* Dropdown menu */}
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
          <div className="px-4 py-2 border-b">
            <p className="text-sm font-medium text-gray-900">{user?.firstName} {user?.lastName}</p>
            <p className="text-sm text-gray-500">{user?.emailAddresses[0]?.emailAddress}</p>
          </div>
          <button
            onClick={signOut}
            className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
          >
            Cerrar Sesión
          </button>
        </div>
      </div>
    );
  }
};