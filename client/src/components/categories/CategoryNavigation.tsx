/**
 * CATEGORY NAVIGATION COMPONENT - Componente Desacoplado de Navegación
 * 
 * Componente completamente desacoplado para navegación de categorías.
 * Incluye dropdown jerárquico, búsqueda y navegación responsive.
 */

import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useCategoryNavigation, useCategorySearch } from '../../hooks/useCategories';
import type { CategoryNavigationItem } from '../../services/categories.api';

// ============================================================================
// INTERFACES
// ============================================================================

interface CategoryNavigationProps {
  className?: string;
  maxDepth?: number;
  showSearch?: boolean;
  onCategorySelect?: (category: CategoryNavigationItem) => void;
}

interface CategoryDropdownProps {
  categories: CategoryNavigationItem[];
  level?: number;
  maxDepth?: number;
  onSelect?: (category: CategoryNavigationItem) => void;
}

interface CategorySearchProps {
  onSelect?: (category: CategoryNavigationItem) => void;
  placeholder?: string;
  className?: string;
}

// ============================================================================
// CATEGORY NAVIGATION MAIN COMPONENT
// ============================================================================

export const CategoryNavigation: React.FC<CategoryNavigationProps> = ({
  className = '',
  maxDepth = 3,
  showSearch = true,
  onCategorySelect,
}) => {
  const { data: categories, loading, error } = useCategoryNavigation();
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  if (loading) {
    return <CategoryNavigationSkeleton />;
  }

  if (error) {
    return <CategoryNavigationError error={error} />;
  }

  if (!categories || categories.length === 0) {
    return <CategoryNavigationEmpty />;
  }

  return (
    <nav className={`category-navigation ${className}`}>
      {/* Mobile Toggle */}
      <div className="md:hidden">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="flex items-center justify-between w-full px-4 py-2 text-left bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <span>Categories</span>
          <svg
            className={`w-5 h-5 transition-transform ${isOpen ? 'rotate-180' : ''}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </button>
      </div>

      {/* Desktop Navigation */}
      <div className={`${isOpen ? 'block' : 'hidden'} md:block`}>
        {showSearch && (
          <div className="mb-4">
            <CategorySearch onSelect={onCategorySelect} />
          </div>
        )}

        <CategoryDropdown
          categories={categories}
          maxDepth={maxDepth}
          onSelect={(category) => {
            onCategorySelect?.(category);
            setIsOpen(false);
          }}
        />
      </div>
    </nav>
  );
};

// ============================================================================
// CATEGORY DROPDOWN COMPONENT
// ============================================================================

const CategoryDropdown: React.FC<CategoryDropdownProps> = ({
  categories,
  level = 0,
  maxDepth = 3,
  onSelect,
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());

  const toggleExpanded = (categoryId: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(categoryId)) {
      newExpanded.delete(categoryId);
    } else {
      newExpanded.add(categoryId);
    }
    setExpandedCategories(newExpanded);
  };

  return (
    <ul className={`category-dropdown level-${level}`}>
      {categories.map((category) => (
        <li key={category.id} className="category-item">
          <div className="flex items-center justify-between">
            <Link
              to={`/categories/${category.slug}`}
              className="flex-1 px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 rounded-md transition-colors"
              onClick={() => onSelect?.(category)}
            >
              <span className="font-medium">{category.name}</span>
              {category.productCount > 0 && (
                <span className="ml-2 text-xs text-gray-500">
                  ({category.productCount})
                </span>
              )}
            </Link>

            {category.children && category.children.length > 0 && level < maxDepth && (
              <button
                onClick={() => toggleExpanded(category.id)}
                className="p-1 text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  className={`w-4 h-4 transition-transform ${
                    expandedCategories.has(category.id) ? 'rotate-90' : ''
                  }`}
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>

          {category.children &&
            category.children.length > 0 &&
            level < maxDepth &&
            expandedCategories.has(category.id) && (
              <div className="ml-4 mt-1">
                <CategoryDropdown
                  categories={category.children}
                  level={level + 1}
                  maxDepth={maxDepth}
                  onSelect={onSelect}
                />
              </div>
            )}
        </li>
      ))}
    </ul>
  );
};

// ============================================================================
// CATEGORY SEARCH COMPONENT
// ============================================================================

const CategorySearch: React.FC<CategorySearchProps> = ({
  onSelect,
  placeholder = 'Search categories...',
  className = '',
}) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const { data: results, loading, search } = useCategorySearch();
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (query.trim()) {
        search(query);
        setIsOpen(true);
      } else {
        setIsOpen(false);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [query, search]);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={placeholder}
          className="w-full px-4 py-2 pl-10 pr-4 text-sm border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
        <div className="absolute inset-y-0 left-0 flex items-center pl-3">
          <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        {loading && (
          <div className="absolute inset-y-0 right-0 flex items-center pr-3">
            <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          </div>
        )}
      </div>

      {isOpen && results && results.length > 0 && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
          {results.map((category) => (
            <button
              key={category.id}
              onClick={() => {
                onSelect?.(category as any);
                setQuery('');
                setIsOpen(false);
              }}
              className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 focus:outline-none focus:bg-gray-100"
            >
              <div className="font-medium">{category.name}</div>
              {category.description && (
                <div className="text-xs text-gray-500 truncate">{category.description}</div>
              )}
            </button>
          ))}
        </div>
      )}

      {isOpen && query && results && results.length === 0 && !loading && (
        <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg">
          <div className="px-4 py-2 text-sm text-gray-500">No categories found</div>
        </div>
      )}
    </div>
  );
};

// ============================================================================
// LOADING AND ERROR STATES
// ============================================================================

const CategoryNavigationSkeleton: React.FC = () => (
  <div className="category-navigation-skeleton">
    <div className="space-y-2">
      {[...Array(5)].map((_, i) => (
        <div key={i} className="h-8 bg-gray-200 rounded animate-pulse"></div>
      ))}
    </div>
  </div>
);

const CategoryNavigationError: React.FC<{ error: string }> = ({ error }) => (
  <div className="category-navigation-error p-4 bg-red-50 border border-red-200 rounded-md">
    <div className="flex">
      <svg className="w-5 h-5 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
      <div className="ml-3">
        <h3 className="text-sm font-medium text-red-800">Error loading categories</h3>
        <p className="mt-1 text-sm text-red-700">{error}</p>
      </div>
    </div>
  </div>
);

const CategoryNavigationEmpty: React.FC = () => (
  <div className="category-navigation-empty p-4 text-center text-gray-500">
    <svg className="w-12 h-12 mx-auto mb-2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
    </svg>
    <p>No categories available</p>
  </div>
);

export default CategoryNavigation;