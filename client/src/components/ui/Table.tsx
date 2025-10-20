/**
 * TABLE COMPONENT - Jony Ive Inspired
 * 
 * Tabla elegante con interacciones fluidas.
 * Diseño limpio que prioriza la legibilidad de datos.
 */

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronUpIcon, ChevronDownIcon } from '@heroicons/react/24/outline';
import { TableProps, TableColumn } from './types';
import { cn } from '../../utils/cn';
import { Loading } from './Loading';
import { EmptyState } from './EmptyState';

// ============================================================================
// TABLE COMPONENT
// ============================================================================

export function Table<T = any>({
  columns,
  data,
  loading = false,
  emptyText = 'No hay datos disponibles',
  onSort,
  sortKey,
  sortDirection,
  className,
}: TableProps<T>) {
  const [hoveredRow, setHoveredRow] = useState<number | null>(null);

  const handleSort = (key: string) => {
    if (!onSort) return;
    
    const newDirection = sortKey === key && sortDirection === 'asc' ? 'desc' : 'asc';
    onSort(key, newDirection);
  };

  const getSortIcon = (columnKey: string) => {
    if (sortKey !== columnKey) return null;
    
    return sortDirection === 'asc' ? (
      <ChevronUpIcon className="h-4 w-4" />
    ) : (
      <ChevronDownIcon className="h-4 w-4" />
    );
  };

  if (loading) {
    return (
      <div className="w-full">
        <TableSkeleton />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="w-full">
        <EmptyState message={emptyText} />
      </div>
    );
  }

  return (
    <div className={cn('w-full overflow-hidden', className)}>
      {/* Table Container */}
      <div className="overflow-x-auto">
        <table className="w-full">
          {/* Table Header */}
          <thead>
            <tr className="border-b border-gray-100">
              {columns.map((column) => (
                <th
                  key={column.key}
                  className={cn(
                    'px-6 py-4 text-left',
                    'text-xs font-semibold text-gray-500 uppercase tracking-wider',
                    'bg-gray-50/50',
                    column.sortable && 'cursor-pointer select-none hover:bg-gray-50',
                    column.align === 'center' && 'text-center',
                    column.align === 'right' && 'text-right',
                  )}
                  style={{ width: column.width }}
                  onClick={() => column.sortable && handleSort(column.key)}
                >
                  <div className="flex items-center gap-2">
                    <span>{column.title}</span>
                    {column.sortable && (
                      <motion.div
                        initial={{ opacity: 0.5 }}
                        animate={{ 
                          opacity: sortKey === column.key ? 1 : 0.5,
                          scale: sortKey === column.key ? 1.1 : 1,
                        }}
                        transition={{ duration: 0.2 }}
                      >
                        {getSortIcon(column.key) || (
                          <ChevronUpIcon className="h-4 w-4 opacity-30" />
                        )}
                      </motion.div>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-gray-50">
            <AnimatePresence mode="popLayout">
              {data.map((record, index) => (
                <motion.tr
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ 
                    duration: 0.3,
                    delay: index * 0.05,
                    ease: "easeOut"
                  }}
                  className={cn(
                    'group transition-all duration-200',
                    'hover:bg-gray-50/50',
                    hoveredRow === index && 'bg-gray-50/70',
                  )}
                  onMouseEnter={() => setHoveredRow(index)}
                  onMouseLeave={() => setHoveredRow(null)}
                >
                  {columns.map((column) => {
                    const value = record[column.key];
                    const cellContent = column.render 
                      ? column.render(value, record, index)
                      : value;

                    return (
                      <td
                        key={column.key}
                        className={cn(
                          'px-6 py-4',
                          'text-sm text-gray-900',
                          'whitespace-nowrap',
                          column.align === 'center' && 'text-center',
                          column.align === 'right' && 'text-right',
                        )}
                      >
                        <motion.div
                          initial={{ opacity: 0.8 }}
                          animate={{ 
                            opacity: hoveredRow === index ? 1 : 0.9,
                            x: hoveredRow === index ? 2 : 0,
                          }}
                          transition={{ duration: 0.2 }}
                        >
                          {cellContent}
                        </motion.div>
                      </td>
                    );
                  })}
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// TABLE SKELETON
// ============================================================================

function TableSkeleton() {
  return (
    <div className="w-full overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-100">
              {Array.from({ length: 4 }).map((_, index) => (
                <th key={index} className="px-6 py-4 bg-gray-50/50">
                  <div className="h-4 bg-gray-200 rounded animate-pulse" />
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {Array.from({ length: 5 }).map((_, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: 4 }).map((_, colIndex) => (
                  <td key={colIndex} className="px-6 py-4">
                    <div 
                      className="h-4 bg-gray-100 rounded animate-pulse"
                      style={{ 
                        animationDelay: `${(rowIndex * 4 + colIndex) * 100}ms` 
                      }}
                    />
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============================================================================
// TABLE CELL COMPONENTS
// ============================================================================

interface TableCellProps {
  children: React.ReactNode;
  className?: string;
}

export const TableCell = ({ children, className }: TableCellProps) => {
  return (
    <div className={cn('flex items-center gap-3', className)}>
      {children}
    </div>
  );
};

interface TableAvatarCellProps {
  src?: string;
  name: string;
  subtitle?: string;
  className?: string;
}

export const TableAvatarCell = ({ 
  src, 
  name, 
  subtitle, 
  className 
}: TableAvatarCellProps) => {
  return (
    <TableCell className={className}>
      <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center overflow-hidden">
        {src ? (
          <img src={src} alt={name} className="h-full w-full object-cover" />
        ) : (
          <span className="text-sm font-medium text-gray-600">
            {name.charAt(0).toUpperCase()}
          </span>
        )}
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-gray-900 truncate">
          {name}
        </p>
        {subtitle && (
          <p className="text-xs text-gray-500 truncate">
            {subtitle}
          </p>
        )}
      </div>
    </TableCell>
  );
};

interface TableStatusCellProps {
  status: 'active' | 'inactive' | 'pending' | 'error';
  label?: string;
  className?: string;
}

export const TableStatusCell = ({ 
  status, 
  label, 
  className 
}: TableStatusCellProps) => {
  const statusConfig = {
    active: {
      color: 'bg-green-100 text-green-800',
      dot: 'bg-green-500',
      label: label || 'Activo',
    },
    inactive: {
      color: 'bg-gray-100 text-gray-800',
      dot: 'bg-gray-400',
      label: label || 'Inactivo',
    },
    pending: {
      color: 'bg-yellow-100 text-yellow-800',
      dot: 'bg-yellow-500',
      label: label || 'Pendiente',
    },
    error: {
      color: 'bg-red-100 text-red-800',
      dot: 'bg-red-500',
      label: label || 'Error',
    },
  };

  const config = statusConfig[status];

  return (
    <TableCell className={className}>
      <span className={cn(
        'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium',
        config.color
      )}>
        <span className={cn('h-1.5 w-1.5 rounded-full', config.dot)} />
        {config.label}
      </span>
    </TableCell>
  );
};

interface TableActionsCellProps {
  children: React.ReactNode;
  className?: string;
}

export const TableActionsCell = ({ children, className }: TableActionsCellProps) => {
  return (
    <TableCell className={cn('justify-end', className)}>
      <div className="flex items-center gap-2">
        {children}
      </div>
    </TableCell>
  );
};