/**
 * ACCOUNT DASHBOARD - Dashboard Principal del Cliente
 */

import { useAuth } from '../../context/AuthContext';
import { Card } from '../../components/ui';
import {
  ShoppingBagIcon,
  TruckIcon,
  CheckCircleIcon,
  ClockIcon,
} from '@heroicons/react/24/outline';

export default function AccountDashboard() {
  const { user } = useAuth();

  const stats = [
    {
      name: 'Órdenes Totales',
      value: '12',
      icon: ShoppingBagIcon,
      color: 'bg-blue-500',
    },
    {
      name: 'En Tránsito',
      value: '2',
      icon: TruckIcon,
      color: 'bg-yellow-500',
    },
    {
      name: 'Completadas',
      value: '10',
      icon: CheckCircleIcon,
      color: 'bg-green-500',
    },
    {
      name: 'Pendientes',
      value: '0',
      icon: ClockIcon,
      color: 'bg-gray-500',
    },
  ];

  const recentOrders = [
    {
      id: 'ORD-001',
      date: '2024-01-15',
      total: 150.00,
      status: 'Entregado',
      items: 3,
    },
    {
      id: 'ORD-002',
      date: '2024-01-10',
      total: 89.99,
      status: 'En tránsito',
      items: 2,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          ¡Bienvenido, {user?.name || 'Usuario'}!
        </h1>
        <p className="text-gray-600 mt-1">
          Aquí puedes gestionar tus órdenes, direcciones y preferencias
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.name}>
              <div className="flex items-center space-x-4">
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">{stat.name}</p>
                  <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Recent Orders */}
      <Card>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Órdenes Recientes</h2>
          <a href="/account/orders" className="text-sm text-blue-600 hover:text-blue-700">
            Ver todas
          </a>
        </div>

        <div className="space-y-4">
          {recentOrders.map((order) => (
            <div
              key={order.id}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1">
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-gray-900">{order.id}</p>
                    <p className="text-sm text-gray-500">{order.date}</p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded-full ${
                      order.status === 'Entregado'
                        ? 'bg-green-100 text-green-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
              <div className="text-right">
                <p className="font-semibold text-gray-900">${order.total.toFixed(2)}</p>
                <p className="text-sm text-gray-500">{order.items} productos</p>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <a href="/account/orders" className="block">
            <ShoppingBagIcon className="w-8 h-8 text-blue-600 mb-2" />
            <h3 className="font-semibold text-gray-900">Ver Órdenes</h3>
            <p className="text-sm text-gray-600 mt-1">
              Revisa el estado de tus compras
            </p>
          </a>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <a href="/account/addresses" className="block">
            <TruckIcon className="w-8 h-8 text-green-600 mb-2" />
            <h3 className="font-semibold text-gray-900">Direcciones</h3>
            <p className="text-sm text-gray-600 mt-1">
              Gestiona tus direcciones de envío
            </p>
          </a>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer">
          <a href="/account/settings" className="block">
            <CheckCircleIcon className="w-8 h-8 text-purple-600 mb-2" />
            <h3 className="font-semibold text-gray-900">Configuración</h3>
            <p className="text-sm text-gray-600 mt-1">
              Actualiza tu información personal
            </p>
          </a>
        </Card>
      </div>
    </div>
  );
}
