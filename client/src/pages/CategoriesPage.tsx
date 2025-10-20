/**
 * CATEGORIES PAGE - Página Principal de Gestión de Categorías
 * 
 * Página completa que integra el CategoryManager con layout y navegación.
 * Ejemplo de implementación del sistema de categorías.
 */

import { motion } from 'framer-motion';
import { CategoryManager } from '../components/categories/CategoryManager';

// ============================================================================
// CATEGORIES PAGE COMPONENT
// ============================================================================

export function CategoriesPage() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100"
    >
      {/* Page Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white/80 backdrop-blur-sm border-b border-gray-200/50 sticky top-0 z-40"
      >
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Gestión de Categorías
              </h1>
              <p className="text-gray-600 mt-1">
                Organiza y administra las categorías de tu tienda
              </p>
            </div>
            
            {/* Optional: Breadcrumb or additional navigation */}
            <nav className="text-sm text-gray-500">
              <span>Dashboard</span>
              <span className="mx-2">/</span>
              <span className="text-gray-900 font-medium">Categorías</span>
            </nav>
          </div>
        </div>
      </motion.header>

      {/* Main Content */}
      <main>
        <CategoryManager />
      </main>
    </motion.div>
  );
}

export default CategoriesPage;