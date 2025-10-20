/**
 * CATEGORY STATS COMPONENT - Jony Ive Inspired
 * 
 * Estadísticas visuales elegantes con microinteracciones.
 * Dashboard minimalista que muestra métricas clave.
 */

import { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { 
  FolderIcon,
  EyeIcon,
  ChartBarIcon,
  CubeIcon,
} from '@heroicons/react/24/outline';

import { Card } from '../ui';
import { categoriesApi } from '../../services/categories.api';
import type { CategoryStatsResponse } from '../../types/category';
import { cn } from '../../utils/cn';

// ============================================================================
// TYPES
// ============================================================================

interface CategoryStatsProps {
  className?: string;
}

interface StatCardProps {
  title: string;
  value: number;
  icon: React.ReactNode;
  color: 'blue' | 'green' | 'purple' | 'orange';
  delay?: number;
}

// ============================================================================
// CATEGORY STATS COMPONENT
// ============================================================================

export function CategoryStats({ className }: CategoryStatsProps) {
  const [stats, setStats] = useState<CategoryStatsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // ============================================================================
  // EFFECTS
  // ============================================================================

  useEffect(() => {
    const fetchStats = async () => {
      try {
        setLoading(true);
        const response = await categoriesApi.getCategoryStats();
        setStats(response);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar estadísticas');
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // ============================================================================
  // RENDER HELPERS
  // ============================================================================

  if (loading) {
    return (
      <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6', className)}>
        {Array.from({ length: 4 }).map((_, index) => (
          <StatCardSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error || !stats) {
    return (
      <Card className={cn('p-6 text-center', className)}>
        <p className="text-red-600">{error || 'Error al cargar estadísticas'}</p>
      </Card>
    );
  }

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className={cn('grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6', className)}>
      <StatCard
        title="Total Categorías"
        value={stats.totalCategories}
        icon={<FolderIcon className="h-6 w-6" />}
        color="blue"
        delay={0}
      />
      
      <StatCard
        title="Categorías Activas"
        value={stats.activeCategories}
        icon={<EyeIcon className="h-6 w-6" />}
        color="green"
        delay={0.1}
      />
      
      <StatCard
        title="Categorías Raíz"
        value={stats.rootCategories}
        icon={<ChartBarIcon className="h-6 w-6" />}
        color="purple"
        delay={0.2}
      />
      
      <StatCard
        title="Con Productos"
        value={stats.categoriesWithProducts}
        icon={<CubeIcon className="h-6 w-6" />}
        color="orange"
        delay={0.3}
      />
    </div>
  );
}

// ============================================================================
// STAT CARD COMPONENT
// ============================================================================

function StatCard({ title, value, icon, color, delay = 0 }: StatCardProps) {
  const [displayValue, setDisplayValue] = useState(0);

  // Animate number counting
  useEffect(() => {
    const duration = 1000; // 1 second
    const steps = 30;
    const increment = value / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setDisplayValue(value);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(current));
      }
    }, duration / steps);

    return () => clearInterval(timer);
  }, [value]);

  const colorClasses = {
    blue: {
      bg: 'bg-blue-50',
      icon: 'text-blue-600',
      accent: 'bg-blue-600',
    },
    green: {
      bg: 'bg-green-50',
      icon: 'text-green-600',
      accent: 'bg-green-600',
    },
    purple: {
      bg: 'bg-purple-50',
      icon: 'text-purple-600',
      accent: 'bg-purple-600',
    },
    orange: {
      bg: 'bg-orange-50',
      icon: 'text-orange-600',
      accent: 'bg-orange-600',
    },
  };

  const colors = colorClasses[color];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ 
        duration: 0.5, 
        delay,
        type: "spring",
        stiffness: 300,
        damping: 30,
      }}
      whileHover={{ 
        scale: 1.02,
        transition: { duration: 0.2 }
      }}
    >
      <Card className="relative overflow-hidden hover:shadow-lg transition-shadow duration-300">
        <div className="p-6">
          {/* Icon */}
          <motion.div
            className={cn(
              'inline-flex items-center justify-center p-3 rounded-xl mb-4',
              colors.bg
            )}
            whileHover={{ scale: 1.1 }}
            transition={{ duration: 0.2 }}
          >
            <div className={colors.icon}>
              {icon}
            </div>
          </motion.div>

          {/* Value */}
          <motion.div
            className="text-3xl font-bold text-gray-900 mb-2"
            initial={{ scale: 0.5 }}
            animate={{ scale: 1 }}
            transition={{ delay: delay + 0.2, duration: 0.3 }}
          >
            {displayValue.toLocaleString()}
          </motion.div>

          {/* Title */}
          <motion.p
            className="text-sm font-medium text-gray-600"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.4 }}
          >
            {title}
          </motion.p>

          {/* Accent Line */}
          <motion.div
            className={cn('absolute bottom-0 left-0 h-1', colors.accent)}
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ delay: delay + 0.6, duration: 0.8 }}
          />
        </div>
      </Card>
    </motion.div>
  );
}

// ============================================================================
// STAT CARD SKELETON
// ============================================================================

function StatCardSkeleton() {
  return (
    <Card className="p-6">
      <div className="animate-pulse">
        <div className="h-12 w-12 bg-gray-200 rounded-xl mb-4" />
        <div className="h-8 bg-gray-200 rounded w-16 mb-2" />
        <div className="h-4 bg-gray-200 rounded w-24" />
      </div>
    </Card>
  );
}

// ============================================================================
// CATEGORY HEALTH COMPONENT
// ============================================================================

interface CategoryHealthProps {
  stats: CategoryStatsResponse;
  className?: string;
}

export function CategoryHealth({ stats, className }: CategoryHealthProps) {
  const healthScore = useMemo(() => {
    const activeRatio = stats.activeCategories / stats.totalCategories;
    const productRatio = stats.categoriesWithProducts / stats.totalCategories;
    const hierarchyScore = Math.min(stats.maxDepth / 3, 1); // Optimal depth around 3
    
    return Math.round((activeRatio * 0.4 + productRatio * 0.4 + hierarchyScore * 0.2) * 100);
  }, [stats]);

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthBg = (score: number) => {
    if (score >= 80) return 'bg-green-100';
    if (score >= 60) return 'bg-yellow-100';
    return 'bg-red-100';
  };

  return (
    <Card className={cn('p-6', className)}>
      <div className="text-center">
        <motion.div
          className={cn(
            'inline-flex items-center justify-center w-20 h-20 rounded-full mb-4',
            getHealthBg(healthScore)
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
        >
          <span className={cn('text-2xl font-bold', getHealthColor(healthScore))}>
            {healthScore}
          </span>
        </motion.div>
        
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Salud del Catálogo
        </h3>
        
        <p className="text-sm text-gray-600">
          Basado en categorías activas, con productos y estructura jerárquica
        </p>
      </div>
    </Card>
  );
}

