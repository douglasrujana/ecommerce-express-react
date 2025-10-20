/**
 * ADMIN DASHBOARD - Panel de Administración
 */

import React from 'react';

const AdminDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">
          Panel de Administración
        </h1>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Stats Cards */}
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Productos</h3>
            <p className="text-3xl font-bold text-blue-600">150</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Órdenes</h3>
            <p className="text-3xl font-bold text-green-600">45</p>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Usuarios</h3>
            <p className="text-3xl font-bold text-purple-600">1,234</p>
          </div>
        </div>
        
        <div className="mt-8 text-center text-gray-500">
          <p>Dashboard en desarrollo - Próximamente más funcionalidades</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;