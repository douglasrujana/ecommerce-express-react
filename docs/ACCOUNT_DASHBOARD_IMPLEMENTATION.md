# Account Dashboard - Espacio Personal del Cliente

## 📋 Resumen

Se ha implementado un sistema completo de Account/Dashboard para clientes de la tienda, separado del perfil de usuario y enfocado en la gestión de compras y preferencias.

## 🎯 Estructura Implementada

### Layout
**Ruta:** `/account`
**Componente:** `AccountLayout.tsx`

Similar al AdminLayout pero con diseño enfocado en el cliente:
- Sidebar con navegación
- Información del usuario
- Acceso rápido a secciones
- Responsive (mobile-friendly)

### Secciones Implementadas

#### 1. Dashboard (`/account`)
- Vista general de la cuenta
- Estadísticas de órdenes
- Órdenes recientes
- Accesos rápidos

#### 2. Mis Órdenes (`/account/orders`)
- Lista completa de órdenes
- Filtros por estado
- Búsqueda por número de orden
- Detalles de cada orden
- Opción de recompra

#### 3. Direcciones (`/account/addresses`)
- Gestión de direcciones de envío
- Agregar/editar/eliminar direcciones
- (Placeholder - pendiente implementación completa)

#### 4. Métodos de Pago (`/account/payment-methods`)
- Gestión de tarjetas y formas de pago
- (Placeholder - pendiente implementación completa)

#### 5. Devoluciones (`/account/returns`)
- Solicitudes de devolución
- Estado de devoluciones
- (Placeholder - pendiente implementación completa)

#### 6. Facturas (`/account/invoices`)
- Descarga de facturas
- Historial de comprobantes
- (Placeholder - pendiente implementación completa)

#### 7. Favoritos (`/account/wishlist`)
- Lista de productos favoritos
- (Placeholder - pendiente implementación completa)

#### 8. Configuración (`/account/settings`)
- Información personal
- Cambio de contraseña
- Preferencias de cuenta

## 🔐 Autenticación y Roles

### Rol por Defecto
Cuando un usuario se registra, obtiene el rol `user` (cliente).

### Redirección por Rol
- **Admin/Moderator** → `/admin`
- **User (Cliente)** → `/account`

### Protección de Rutas
Todas las rutas de `/account/*` están protegidas y requieren autenticación.

## 📁 Archivos Creados

### Layouts
```
client/src/layouts/
└── AccountLayout.tsx
```

### Páginas
```
client/src/pages/account/
├── AccountDashboard.tsx
├── AccountOrders.tsx
├── AccountAddresses.tsx
├── AccountPaymentMethods.tsx
├── AccountReturns.tsx
├── AccountInvoices.tsx
├── AccountWishlist.tsx
└── AccountSettings.tsx
```

### Rutas Actualizadas
```
client/src/App.tsx
client/src/context/AuthContext.tsx
```

## 🎨 Diseño y UX

### Características del Layout
- **Sidebar Colapsable:** Responsive en mobile
- **Navegación Clara:** Iconos + texto descriptivo
- **User Info:** Muestra nombre y email del usuario
- **Quick Actions:** Acceso rápido a funciones comunes
- **Logout:** Botón de cerrar sesión visible

### Paleta de Colores
- **Primary:** Azul (#3B82F6)
- **Success:** Verde (#10B981)
- **Warning:** Amarillo (#F59E0B)
- **Danger:** Rojo (#EF4444)
- **Neutral:** Grises

## 🚀 Cómo Usar

### Para Clientes

1. **Registro:**
   ```
   /sign-up → Crear cuenta → Redirige a /account
   ```

2. **Login:**
   ```
   /login → Iniciar sesión → Redirige a /account
   ```

3. **Navegación:**
   - Usa el sidebar para acceder a diferentes secciones
   - Dashboard muestra resumen general
   - Cada sección tiene su funcionalidad específica

### Para Desarrolladores

1. **Agregar Nueva Sección:**
   ```typescript
   // 1. Crear página en pages/account/
   // 2. Agregar ruta en App.tsx
   // 3. Agregar item en AccountLayout navigation
   ```

2. **Personalizar Dashboard:**
   ```typescript
   // Editar AccountDashboard.tsx
   // Agregar widgets, estadísticas, etc.
   ```

## 📊 Datos Mock vs Reales

Actualmente las páginas usan datos mock (de ejemplo). Para conectar con datos reales:

### AccountOrders.tsx
```typescript
// Reemplazar mockOrders con:
const { data: orders } = useFetch('/api/orders/my-orders');
```

### AccountDashboard.tsx
```typescript
// Reemplazar stats con:
const { data: stats } = useFetch('/api/users/stats');
```

## 🔜 Próximas Implementaciones

### Prioridad Alta
- [ ] Conectar con API real de órdenes
- [ ] Implementar gestión de direcciones completa
- [ ] Agregar detalles de orden (modal o página)
- [ ] Implementar tracking de envíos

### Prioridad Media
- [ ] Sistema de favoritos/wishlist funcional
- [ ] Gestión de métodos de pago
- [ ] Sistema de devoluciones
- [ ] Descarga de facturas PDF

### Prioridad Baja
- [ ] Notificaciones en tiempo real
- [ ] Chat de soporte
- [ ] Programa de puntos/recompensas
- [ ] Historial de navegación

## 🎯 Diferencia: Profile vs Account

### Profile (`/profile` o `/account/settings`)
- **Propósito:** Información personal del usuario
- **Contenido:**
  - Nombre, email, teléfono
  - Cambiar contraseña
  - Preferencias de notificaciones
  - Configuración de privacidad

### Account (`/account`)
- **Propósito:** Hub de interacción con la tienda
- **Contenido:**
  - Órdenes y compras
  - Direcciones de envío
  - Métodos de pago
  - Devoluciones y facturas
  - Favoritos y wishlist

## 📱 Responsive Design

El AccountLayout es completamente responsive:

- **Desktop (>1024px):** Sidebar fijo, contenido amplio
- **Tablet (768-1024px):** Sidebar colapsable
- **Mobile (<768px):** Sidebar como drawer, navegación hamburguesa

## 🔍 Testing

### Flujo de Prueba

1. **Registro de Usuario:**
   ```
   1. Ir a /sign-up
   2. Completar formulario
   3. Verificar redirección a /account
   4. Verificar que sidebar muestra info del usuario
   ```

2. **Navegación:**
   ```
   1. Hacer clic en cada item del sidebar
   2. Verificar que la ruta cambia
   3. Verificar que el item activo se resalta
   ```

3. **Logout:**
   ```
   1. Hacer clic en "Cerrar Sesión"
   2. Verificar redirección a /login
   3. Verificar que tokens se eliminan
   ```

## 💡 Mejores Prácticas Aplicadas

1. **Separación de Responsabilidades:**
   - Layout separado del contenido
   - Cada página es independiente
   - Componentes reutilizables

2. **Código Limpio:**
   - Nombres descriptivos
   - Comentarios útiles
   - Estructura consistente

3. **UX Profesional:**
   - Feedback visual claro
   - Navegación intuitiva
   - Estados de carga
   - Mensajes de error amigables

4. **Performance:**
   - Lazy loading de páginas
   - Componentes optimizados
   - Imágenes optimizadas (cuando aplique)

## 🤝 Contribuir

Para agregar nuevas funcionalidades al Account Dashboard:

1. Crear la página en `pages/account/`
2. Agregar la ruta en `App.tsx`
3. Agregar el item de navegación en `AccountLayout.tsx`
4. Actualizar esta documentación

## 📚 Referencias

- [Amazon Account](https://www.amazon.com/gp/css/homepage.html)
- [Shopify Customer Account](https://help.shopify.com/en/manual/customers/customer-accounts)
- [WooCommerce My Account](https://woocommerce.com/document/woocommerce-my-account-page/)
