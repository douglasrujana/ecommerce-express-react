/**
 * APP COMPONENT - Aplicación Principal con Routing Avanzado
 * 
 * ARQUITECTURA APLICADA:
 * - Single Page Application (SPA) con React Router
 * - Context Provider Pattern para estado global
 * - Error Boundary Pattern para manejo de errores
 * - Lazy Loading Pattern para code splitting
 * - Layout Pattern para estructura consistente
 * 
 * PRINCIPIOS SOLID:
 * - Single Responsibility: Solo maneja routing y layout principal
 * - Open/Closed: Extensible para nuevas rutas
 * - Dependency Inversion: Depende de abstracciones (Context, Router)
 * 
 * PERFORMANCE OPTIMIZATIONS:
 * - Code splitting con React.lazy
 * - Preloading de rutas críticas
 * - Memoization de componentes pesados
 * - Suspense boundaries para loading states
 */

import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { CartProvider } from './context/CartProvider';
import { ClerkProvider } from '@clerk/clerk-react';
import { DevAuthProvider, RedirectToSignIn as DevRedirectToSignIn } from './components/auth/DevAuthProvider';
import { SignedIn, SignedOut } from './components/auth/UnifiedAuth';

// Layout Components
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import LoadingSpinner from './components/ui/LoadingSpinner';
import ErrorBoundary from './components/ui/ErrorBoundary';

// LAZY LOADING: Code splitting para mejor performance
const HomePage = React.lazy(() => import('./pages/HomePage'));
const ProductDetailPage = React.lazy(() => import('./pages/ProductDetailPage'));
const CartPage = React.lazy(() => import('./pages/CartPage'));
const CheckoutPage = React.lazy(() => import('./pages/CheckoutPage'));
const ProfilePage = React.lazy(() => import('./pages/ProfilePage'));
const SignInPage = React.lazy(() => import('./pages/SignInPage'));
const SignUpPage = React.lazy(() => import('./pages/SignUpPage'));

// Admin Pages (Future)
const AdminDashboard = React.lazy(() => import('./pages/admin/AdminDashboard'));
const AdminProducts = React.lazy(() => import('./pages/admin/AdminProducts'));
const AdminOrders = React.lazy(() => import('./pages/admin/AdminOrders'));

// Category Management
const CategoriesPage = React.lazy(() => import('./pages/CategoriesPage'));

/**
 * ENVIRONMENT CONFIGURATION
 * 
 * Configuración de Clerk para autenticación
 */
const clerkPubKey = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY;
const isDevelopment = import.meta.env.VITE_NODE_ENV === 'development';

// Verificar si tenemos una clave válida de Clerk
const hasValidClerkKey = clerkPubKey && 
  clerkPubKey !== 'pk_test_demo_key_for_development' && 
  clerkPubKey !== 'pk_test_your_clerk_key_here' &&
  clerkPubKey.startsWith('pk_');

// En producción, requerir clave válida
if (!hasValidClerkKey && !isDevelopment) {
  throw new Error('Missing valid Clerk Publishable Key');
}

/**
 * PROTECTED ROUTE COMPONENT
 * 
 * HOC para proteger rutas que requieren autenticación
 * Aplica Security by Default principle
 */
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <>
      <SignedIn>
        {children}
      </SignedIn>
      <SignedOut>
        <DevRedirectToSignIn />
      </SignedOut>
    </>
  );
};

/**
 * ADMIN ROUTE COMPONENT
 * 
 * HOC para proteger rutas de administrador
 * TODO: Implementar verificación de roles
 */
const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ProtectedRoute>
      {/* TODO: Add role-based access control */}
      {children}
    </ProtectedRoute>
  );
};

/**
 * LOADING FALLBACK COMPONENT
 * 
 * Componente de loading para Suspense boundaries
 */
const PageLoadingFallback: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center">
    <LoadingSpinner size="large" />
  </div>
);

/**
 * APP COMPONENT - Componente Principal
 * 
 * PROVIDER PATTERN: Múltiples providers para diferentes responsabilidades
 * - ClerkProvider: Autenticación y gestión de usuarios
 * - CartProvider: Estado global del carrito de compras
 * - Router: Navegación y routing
 * - ErrorBoundary: Manejo de errores a nivel aplicación
 */
function App() {
  // Usar Clerk si tenemos clave válida, sino usar proveedor de desarrollo
  const AuthProvider = hasValidClerkKey ? ClerkProvider : DevAuthProvider;
  const authProps = hasValidClerkKey ? { publishableKey: clerkPubKey } : {};

  return (
    <ErrorBoundary>
      <AuthProvider {...authProps}>
        <CartProvider>
          <Router>
            <div className="App min-h-screen flex flex-col">
              {/* 
                LAYOUT STRUCTURE
                
                Estructura consistente en toda la aplicación:
                - Navbar: Navegación principal y estado del carrito
                - Main: Contenido principal con routing
                - Footer: Información adicional y enlaces
              */}
              
              {/* Navigation Bar - Always visible */}
              <Navbar />
              
              {/* Main Content Area */}
              <main className="flex-1">
                <Suspense fallback={<PageLoadingFallback />}>
                  <Routes>
                    {/* 
                      PUBLIC ROUTES
                      
                      Rutas accesibles sin autenticación
                    */}
                    <Route 
                      path="/" 
                      element={<HomePage />} 
                    />
                    
                    <Route 
                      path="/products/:id" 
                      element={<ProductDetailPage />} 
                    />
                    
                    <Route 
                      path="/cart" 
                      element={<CartPage />} 
                    />
                    
                    {/* 
                      AUTHENTICATION ROUTES
                      
                      Rutas para login y registro
                    */}
                    <Route 
                      path="/sign-in" 
                      element={<SignInPage />} 
                    />
                    
                    <Route 
                      path="/sign-up" 
                      element={<SignUpPage />} 
                    />
                    
                    {/* 
                      PROTECTED ROUTES
                      
                      Rutas que requieren autenticación
                    */}
                    <Route 
                      path="/checkout" 
                      element={
                        <ProtectedRoute>
                          <CheckoutPage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/profile" 
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    <Route 
                      path="/orders" 
                      element={
                        <ProtectedRoute>
                          <ProfilePage />
                        </ProtectedRoute>
                      } 
                    />
                    
                    {/* 
                      ADMIN ROUTES
                      
                      Rutas exclusivas para administradores
                      TODO: Implementar verificación de roles
                    */}
                    <Route 
                      path="/admin" 
                      element={
                        <AdminRoute>
                          <AdminDashboard />
                        </AdminRoute>
                      } 
                    />
                    
                    <Route 
                      path="/admin/products" 
                      element={
                        <AdminRoute>
                          <AdminProducts />
                        </AdminRoute>
                      } 
                    />
                    
                    <Route 
                      path="/admin/orders" 
                      element={
                        <AdminRoute>
                          <AdminOrders />
                        </AdminRoute>
                      } 
                    />
                    
                    <Route 
                      path="/admin/categories" 
                      element={
                        <AdminRoute>
                          <CategoriesPage />
                        </AdminRoute>
                      } 
                    />
                    
                    {/* 
                      CATCH-ALL ROUTES
                      
                      Manejo de rutas no encontradas
                    */}
                    <Route 
                      path="/404" 
                      element={
                        <div className="min-h-screen flex items-center justify-center">
                          <div className="text-center">
                            <h1 className="text-4xl font-bold text-gray-900 mb-4">
                              404 - Página no encontrada
                            </h1>
                            <p className="text-gray-600 mb-8">
                              La página que buscas no existe.
                            </p>
                            <a 
                              href="/" 
                              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                            >
                              Volver al inicio
                            </a>
                          </div>
                        </div>
                      } 
                    />
                    
                    {/* Redirect all unknown routes to 404 */}
                    <Route 
                      path="*" 
                      element={<Navigate to="/404" replace />} 
                    />
                  </Routes>
                </Suspense>
              </main>
              
              {/* Footer - Always visible */}
              <Footer />
            </div>
          </Router>
        </CartProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;
