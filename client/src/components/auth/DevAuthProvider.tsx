/**
 * DEV AUTH PROVIDER - Proveedor de Autenticación para Desarrollo
 * 
 * PROPÓSITO:
 * - Simular autenticación en desarrollo sin Clerk
 * - Permitir desarrollo sin configurar Clerk
 * - Mantener la misma API que Clerk
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  firstName: string;
  lastName: string;
  emailAddresses: Array<{ emailAddress: string }>;
}

interface AuthContextType {
  isSignedIn: boolean;
  user: User | null;
  signIn: () => void;
  signOut: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

interface DevAuthProviderProps {
  children: ReactNode;
}

export const DevAuthProvider: React.FC<DevAuthProviderProps> = ({ children }) => {
  const [isSignedIn, setIsSignedIn] = useState(true); // Auto-signed in para desarrollo
  const [user] = useState<User>({
    id: 'dev-user-123',
    firstName: 'Demo',
    lastName: 'User',
    emailAddresses: [{ emailAddress: 'demo@example.com' }]
  });

  const signIn = () => setIsSignedIn(true);
  const signOut = () => setIsSignedIn(false);

  return (
    <AuthContext.Provider value={{ isSignedIn, user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useDevAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useDevAuth must be used within DevAuthProvider');
  }
  return context;
};

// Componentes compatibles con Clerk
export const SignedIn: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isSignedIn } = useDevAuth();
  return isSignedIn ? <>{children}</> : null;
};

export const SignedOut: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isSignedIn } = useDevAuth();
  return !isSignedIn ? <>{children}</> : null;
};

export const RedirectToSignIn: React.FC = () => {
  const { signIn } = useDevAuth();
  
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h2 className="text-2xl font-bold mb-4">Modo Desarrollo</h2>
        <p className="mb-4">Autenticación simulada para desarrollo</p>
        <button 
          onClick={signIn}
          className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
        >
          Iniciar Sesión (Demo)
        </button>
      </div>
    </div>
  );
};