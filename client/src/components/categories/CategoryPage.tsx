/**
 * CATEGORY PAGE COMPONENT - Componente Desacoplado de Página de Categoría
 * 
 * Componente completamente desacoplado para mostrar una página de categoría.
 * Incluye breadcrumbs, subcategorías, productos y navegación.
 */

import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { useCategoryPageData, useCategoryBreadcrumbs } from '../../hooks/useCategories';
import type { CategoryResponseDto } from '../../../shared/src/schemas/category';

// ============================================================================
// INTERFACES
// ============================================================================

interface CategoryPageProps {
  className?: string;
}

interface CategoryHeaderProps {
  category: CategoryResponseDto;
  breadcrumbs: Array<{ name: string; slug: string; id: string }>;
}

interface CategoryChildrenProps {
  children: CategoryResponseDto[];
  parentSlug: string;
}

interface CategoryProductsProps {
  products: Array<{
    id: string;
    name: string;
    price: number;
    imageUrl?: string;
  }>;
}

// ============================================================================
// MAIN CATEGORY PAGE COMPONENT
// ============================================================================

export const CategoryPage: React.FC<CategoryPageProps> = ({ className = '' }) => {
  const { slug } = useParams<{ slug: string }>();
  const { data: pageData, loading, error, refetch } = useCategoryPageData(slug || '');
  const breadcrumbs = useCategoryBreadcrumbs(slug);

  if (loading) {
    return <CategoryPageSkeleton />;
  }

  if (error) {
    return <CategoryPageError error={error} onRetry={refetch} />;
  }

  if (!pageData) {
    return <CategoryPageNotFound />;
  }

  return (
    <div className={`category-page ${className}`}>
      {/* Breadcrumbs */}
      <CategoryBreadcrumbs breadcrumbs={breadcrumbs} />

      {/* Category Header */}
      <CategoryHeader category={pageData.category} breadcrumbs={breadcrumbs} />

      {/* Subcategories */}
      {pageData.children && pageData.children.length > 0 && (
        <CategoryChildren children={pageData.children} parentSlug={slug || ''} />
      )}

      {/* Products */}
      {pageData.products && pageData.products.length > 0 && (
        <CategoryProducts products={pageData.products} />
      )}

      {/* Empty State */}
      {(!pageData.children || pageData.children.length === 0) &&
        (!pageData.products || pageData.products.length === 0) && (
          <CategoryEmptyState category={pageData.category} />
        )}
    </div>
  );
};

// ============================================================================
// BREADCRUMBS COMPONENT
// ============================================================================

const CategoryBreadcrumbs: React.FC<{ breadcrumbs: Array<{ name: string; slug: string; id: string }> }> = ({
  breadcrumbs,
}) => {
  if (!breadcrumbs || breadcrumbs.length === 0) return null;

  return (
    <nav className="breadcrumbs mb-6" aria-label="Breadcrumb">
      <ol className="flex items-center space-x-2 text-sm text-gray-500">
        {breadcrumbs.map((crumb, index) => (
          <li key={crumb.id} className="flex items-center">
            {index > 0 && (
              <svg className="w-4 h-4 mx-2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            )}
            {index === breadcrumbs.length - 1 ? (
              <span className="font-medium text-gray-900">{crumb.name}</span>
            ) : (
              <Link
                to={crumb.slug}
                className="hover:text-gray-700 transition-colors"
              >
                {crumb.name}
              </Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
};

// ============================================================================
// CATEGORY HEADER COMPONENT
// ============================================================================

const CategoryHeader: React.FC<CategoryHeaderProps> = ({ category, breadcrumbs }) => {
  return (
    <header className="category-header mb-8">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">{category.name}</h1>
          
          {category.description && (
            <p className="text-lg text-gray-600 mb-4 max-w-3xl">{category.description}</p>
          )}

          <div className="flex items-center space-x-4 text-sm text-gray-500">
            {category.childrenCount > 0 && (
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
                {category.childrenCount} subcategories
              </span>
            )}
            
            {category.productCount > 0 && (
              <span className="flex items-center">
                <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                {category.productCount} products
              </span>
            )}
          </div>
        </div>

        {category.image && (
          <div className="ml-6 flex-shrink-0">
            <img
              src={category.image}
              alt={category.name}
              className="w-32 h-32 object-cover rounded-lg shadow-md"
            />
          </div>
        )}
      </div>
    </header>
  );
};

// ============================================================================
// CATEGORY CHILDREN COMPONENT
// ============================================================================

const CategoryChildren: React.FC<CategoryChildrenProps> = ({ children, parentSlug }) => {
  return (
    <section className="category-children mb-12">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Subcategories</h2>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {children.map((child) => (
          <Link
            key={child.id}
            to={`/categories/${child.slug}`}
            className="category-child-card group block p-6 bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            {child.image && (
              <div className="mb-4">
                <img
                  src={child.image}
                  alt={child.name}
                  className="w-full h-32 object-cover rounded-md"
                />
              </div>
            )}
            
            <h3 className="text-lg font-medium text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
              {child.name}
            </h3>
            
            {child.description && (
              <p className="text-sm text-gray-600 mb-3 line-clamp-2">{child.description}</p>
            )}
            
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>{child.productCount} products</span>
              <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

// ============================================================================
// CATEGORY PRODUCTS COMPONENT
// ============================================================================

const CategoryProducts: React.FC<CategoryProductsProps> = ({ products }) => {
  return (
    <section className="category-products">
      <h2 className="text-2xl font-semibold text-gray-900 mb-6">Products</h2>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <Link
            key={product.id}
            to={`/products/${product.id}`}
            className="product-card group block bg-white border border-gray-200 rounded-lg shadow-sm hover:shadow-md transition-shadow overflow-hidden"
          >
            {product.imageUrl && (
              <div className="aspect-w-1 aspect-h-1">
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-200"
                />
              </div>
            )}
            
            <div className="p-4">
              <h3 className="text-lg font-medium text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                {product.name}
              </h3>
              
              <p className="text-xl font-semibold text-blue-600">
                ${product.price.toFixed(2)}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
};

// ============================================================================
// LOADING AND ERROR STATES
// ============================================================================

const CategoryPageSkeleton: React.FC = () => (
  <div className="category-page-skeleton">
    {/* Breadcrumbs skeleton */}
    <div className="flex items-center space-x-2 mb-6">
      <div className="h-4 bg-gray-200 rounded w-16 animate-pulse"></div>
      <div className="h-4 bg-gray-200 rounded w-4 animate-pulse"></div>
      <div className="h-4 bg-gray-200 rounded w-24 animate-pulse"></div>
    </div>

    {/* Header skeleton */}
    <div className="mb-8">
      <div className="h-8 bg-gray-200 rounded w-64 mb-4 animate-pulse"></div>
      <div className="h-4 bg-gray-200 rounded w-96 mb-2 animate-pulse"></div>
      <div className="h-4 bg-gray-200 rounded w-80 animate-pulse"></div>
    </div>

    {/* Grid skeleton */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
      {[...Array(8)].map((_, i) => (
        <div key={i} className="bg-gray-200 rounded-lg h-64 animate-pulse"></div>
      ))}
    </div>
  </div>
);

const CategoryPageError: React.FC<{ error: string; onRetry: () => void }> = ({ error, onRetry }) => (
  <div className="category-page-error text-center py-12">
    <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Error loading category</h2>
    <p className="text-gray-600 mb-6">{error}</p>
    <button
      onClick={onRetry}
      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
    >
      Try again
    </button>
  </div>
);

const CategoryPageNotFound: React.FC = () => (
  <div className="category-page-not-found text-center py-12">
    <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
    <h2 className="text-2xl font-semibold text-gray-900 mb-2">Category not found</h2>
    <p className="text-gray-600 mb-6">The category you're looking for doesn't exist.</p>
    <Link
      to="/categories"
      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
    >
      Browse all categories
    </Link>
  </div>
);

const CategoryEmptyState: React.FC<{ category: CategoryResponseDto }> = ({ category }) => (
  <div className="category-empty-state text-center py-12">
    <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
    </svg>
    <h3 className="text-xl font-semibold text-gray-900 mb-2">No items in {category.name}</h3>
    <p className="text-gray-600 mb-6">This category doesn't have any products or subcategories yet.</p>
    <Link
      to="/categories"
      className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
    >
      Browse other categories
    </Link>
  </div>
);

export default CategoryPage;