/**
 * ADMIN DASHBOARD - Página Principal del Panel Admin
 * 
 * Dashboard con métricas clave, gráficos y resumen del sistema.
 */

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  UsersIcon,
  ShoppingBagIcon,
  FolderIcon,
  ShoppingCartIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
} from '@heroicons/react/24/outline';
import { Card, Skeleton } from '../../components/ui';

interface DashboardStats {
  users: { total: number; trend: number };
  products: { total: number; trend: number };
  categories: { total: number; trend: number };
  orders: { total: number; trend: number };
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Simular carga de datos
    setTimeout(() => {
      setStats({
        users: { total: 1, trend: 0 },
        products: { total: 0, trend: 0 },
        categories: { total: 8, trend: 0 },
        orders: { total: 0, trend: 0 },
      });
      setLoading(false);
    }, 1000);
  }, []);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">
          Bienvenido al panel de administración
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Usuarios"
          value={stats?.users.total}
          trend={stats?.users.trend}
          icon={UsersIcon}
          color="blue"
          loading={loading}
          link="/admin/users"
        />
        <StatCard
          title="Productos"
          value={stats?.products.total}
          trend={stats?.products.trend}
          icon={ShoppingBagIcon}
          color="green"
          loading={loading}
          link="/admin/products"
        />
        <StatCard
          title="Categorías"
          value={stats?.categories.total}
          trend={stats?.categories.trend}
          icon={FolderIcon}
          color="purple"
          loading={loading}
          link="/admin/categories"
        />
        <StatCard
          title="Pedidos"
          value={stats?.orders.total}
          trend={stats?.orders.trend}
          icon={ShoppingCartIcon}
          color="orange"
          loading={loading}
          link="/admin/orders"
        />
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Actividad Reciente
          </h2>
          <div className="space-y-3">
            <ActivityItem
              title="Nuevo usuario registrado"
              description="admin@example.com"
              time="Hace 5 minutos"
            />
            <ActivityItem
              title="Sistema iniciado"
              description="Servidor en línea"
              time="Hace 1 hora"
            />
          </div>
        </Card>

        <Card>
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Acciones Rápidas
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <QuickAction
              title="Nuevo Producto"
              link="/admin/products/new"
              icon="+"
            />
            <QuickAction
              title="Nueva Categoría"
              link="/admin/categories"
              icon="+"
            />
            <QuickAction
              title="Ver Pedidos"
              link="/admin/orders"
              icon="→"
            />
            <QuickAction
              title="Configuración"
              link="/admin/settings"
              icon="⚙"
            />
          </div>
        </Card>
      </div>
    </div>
  );
}

// Stat Card Component
interface StatCardProps {
  title: string;
  value?: number;
  trend?: number;
  icon: React.ComponentType<{ className?: string }>;
  color: 'blue' | 'green' | 'purple' | 'orange';
  loading: boolean;
  link: string;
}

function StatCard({ title, value, trend, icon: Icon, color, loading, link }: StatCardProps) {
  const colors = {
    blue: 'bg-blue-50 text-blue-600',
    green: 'bg-green-50 text-green-600',
    purple: 'bg-purple-50 text-purple-600',
    orange: 'bg-orange-50 text-orange-600',
  };

  if (loading) {
    return (
      <Card>
        <div className="space-y-3">
          <Skeleton height={20} width="60%" />
          <Skeleton height={32} width="40%" />
          <Skeleton height={16} width="50%" />
        </div>
      </Card>
    );
  }

  return (
    <Link to={link}>
      <Card className="hover:shadow-md transition-shadow cursor-pointer">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600 mb-1">{title}</p>
            <p className="text-3xl font-bold text-gray-900">{value || 0}</p>
            {trend !== undefined && trend !== 0 && (
              <div className="flex items-center gap-1 mt-2">
                {trend > 0 ? (
                  <ArrowTrendingUpIcon className="w-4 h-4 text-green-600" />
                ) : (
                  <ArrowTrendingDownIcon className="w-4 h-4 text-red-600" />
                )}
                <span
                  className={`text-sm font-medium ${
                    trend > 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {Math.abs(trend)}%
                </span>
              </div>
            )}
          </div>
          <div className={`p-3 rounded-lg ${colors[color]}`}>
            <Icon className="w-6 h-6" />
          </div>
        </div>
      </Card>
    </Link>
  );
}

// Activity Item Component
interface ActivityItemProps {
  title: string;
  description: string;
  time: string;
}

function ActivityItem({ title, description, time }: ActivityItemProps) {
  return (
    <div className="flex items-start gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors">
      <div className="w-2 h-2 bg-blue-600 rounded-full mt-2" />
      <div className="flex-1">
        <p className="text-sm font-medium text-gray-900">{title}</p>
        <p className="text-sm text-gray-600">{description}</p>
        <p className="text-xs text-gray-500 mt-1">{time}</p>
      </div>
    </div>
  );
}

// Quick Action Component
interface QuickActionProps {
  title: string;
  link: string;
  icon: string;
}

function QuickAction({ title, link, icon }: QuickActionProps) {
  return (
    <Link
      to={link}
      className="p-4 border-2 border-gray-200 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-all text-center"
    >
      <div className="text-2xl mb-2">{icon}</div>
      <p className="text-sm font-medium text-gray-900">{title}</p>
    </Link>
  );
}
