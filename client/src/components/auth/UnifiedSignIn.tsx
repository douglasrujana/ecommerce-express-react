/**
 * UNIFIED SIGN IN COMPONENT - Componente de Inicio de Sesión Unificado
 * 
 * PROPÓSITO:
 * - Funcionar con Clerk o DevAuthProvider
 * - Proporcionar UI consistente para autenticación
 * - Manejar redirección después del login
 */

import React from 'react';
import { SignIn as ClerkSignIn } from '@clerk/clerk-react';
import { useDevAuth } from './DevAuthProvider';
import { useNavigate } from 'react-router-dom';

// Detectar si estamos usando Clerk
const isUsingClerk = () => {
  const clerkKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
  return clerkKey && 
    clerkKey !== 'pk_test_demo_key_for_development' && 
    clerkKey !== 'pk_test_your_clerk_key_here' &&
    clerkKey.startsWith('pk_');
};

export const UnifiedSignIn: React.FC = () => {
  const navigate = useNavigate();

  if (isUsingClerk()) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <ClerkSignIn 
          redirectUrl="/"
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-lg"
            }
          }}
        />
      </div>
    );
  } else {
    // Componente de desarrollo
    const { signIn } = useDevAuth();

    const handleSignIn = () => {
      signIn();
      navigate('/');
    };

    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div>
            <div className="mx-auto h-12 w-12 flex items-center justify-center rounded-full bg-blue-100">
              <span className="text-2xl">🛍️</span>
            </div>
            <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
              Iniciar Sesión
            </h2>
            <p className="mt-2 text-center text-sm text-gray-600">
              Modo de desarrollo - Autenticación simulada
            </p>
          </div>
          
          <div className="mt-8 space-y-6">
            <div className="bg-white py-8 px-6 shadow rounded-lg">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Email (Demo)
                  </label>
                  <input
                    type="email"
                    value="demo@example.com"
                    disabled
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Contraseña (Demo)
                  </label>
                  <input
                    type="password"
                    value="••••••••"
                    disabled
                    className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-50 text-gray-500"
                  />
                </div>
                
                <button
                  onClick={handleSignIn}
                  className="w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                >
                  Iniciar Sesión (Demo)
                </button>
                
                <div className="text-center">
                  <p className="text-xs text-gray-500">
                    Este es un modo de desarrollo. En producción se usará Clerk.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
};