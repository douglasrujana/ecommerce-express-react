/**
 * MAIN LAYOUT COMPONENT
 * 
 * PROPÓSITO:
 * - Layout principal que envuelve todas las páginas
 * - Incluye Navbar, contenido principal y Footer
 * - Maneja el estado global de autenticación y carrito
 * 
 * CASOS DE USO:
 * - Wrapper para todas las páginas de la aplicación
 * - Proporciona estructura consistente
 * - Maneja navegación y estado global
 */

import React, { ReactNode } from 'react';
import { Navbar } from './Navbar';
import { Footer } from './Footer';

interface MainLayoutProps {
  children: ReactNode;
  cartItemCount?: number;
  isAuthenticated?: boolean;
  userEmail?: string;
  onSearch?: (query: string) => void;
  onSignOut?: () => void;
  showFooter?: boolean;
  className?: string;
}

export const MainLayout: React.FC<MainLayoutProps> = ({
  children,
  cartItemCount = 0,
  isAuthenticated = false,
  userEmail,
  onSearch,
  onSignOut,
  showFooter = true,
  className = '',
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      {/* Navigation */}
      <Navbar
        cartItemCount={cartItemCount}
        isAuthenticated={isAuthenticated}
        userEmail={userEmail}
        onSearch={onSearch}
        onSignOut={onSignOut}
      />

      {/* Main Content */}
      <main className={`flex-1 ${className}`}>
        {children}
      </main>

      {/* Footer */}
      {showFooter && <Footer />}
    </div>
  );
};