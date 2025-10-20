# Requirements Document - Admin Layout & Navigation

## Introduction

Este documento define los requisitos para implementar un panel de administración profesional con navegación clara, sidebar lateral, y flujo de páginas bien definido. El objetivo es crear una experiencia de usuario coherente para administradores que gestionen usuarios, productos, categorías y pedidos.

## Requirements

### Requirement 1: Admin Layout Structure

**User Story:** Como administrador, quiero tener un panel de administración con navegación lateral clara, para poder acceder fácilmente a todas las funcionalidades administrativas.

#### Acceptance Criteria

1. WHEN un admin accede a `/admin` THEN el sistema SHALL mostrar un layout con sidebar lateral, topbar superior y área de contenido principal
2. WHEN el admin está en cualquier página de admin THEN el sistema SHALL mantener el sidebar visible con la sección actual resaltada
3. WHEN el admin hace clic en una opción del sidebar THEN el sistema SHALL navegar a la ruta correspondiente sin recargar la página completa
4. WHEN la pantalla es menor a 768px THEN el sistema SHALL colapsar el sidebar y mostrar un botón hamburguesa
5. IF el usuario no es admin THEN el sistema SHALL redirigir a la página de inicio

### Requirement 2: Sidebar Navigation

**User Story:** Como administrador, quiero ver un menú lateral con todas las secciones administrativas organizadas, para navegar rápidamente entre diferentes funcionalidades.

#### Acceptance Criteria

1. WHEN el sidebar se renderiza THEN el sistema SHALL mostrar las siguientes secciones en orden:
   - Dashboard (resumen general)
   - Usuarios (gestión de usuarios)
   - Productos (gestión de productos)
   - Categorías (gestión de categorías)
   - Pedidos (gestión de pedidos)
   - Roles y Permisos (gestión de roles y permisos)
   - Configuración (ajustes del sistema)

2. WHEN el admin está en una ruta específica THEN el sistema SHALL resaltar visualmente el ítem correspondiente en el sidebar
3. WHEN el admin hace hover sobre un ítem THEN el sistema SHALL mostrar un efecto visual de hover
4. WHEN el sidebar está colapsado THEN el sistema SHALL mostrar solo los iconos de cada sección
5. WHEN el admin hace clic en el botón de colapsar THEN el sistema SHALL animar la transición del sidebar

### Requirement 3: Topbar (Barra Superior)

**User Story:** Como administrador, quiero ver mi información de usuario y acciones rápidas en la barra superior, para tener acceso rápido a mi perfil y notificaciones.

#### Acceptance Criteria

1. WHEN el topbar se renderiza THEN el sistema SHALL mostrar:
   - Logo o nombre de la aplicación (lado izquierdo)
   - Botón de colapsar sidebar (lado izquierdo)
   - Nombre del admin actual (lado derecho)
   - Avatar del admin (lado derecho)
   - Icono de notificaciones con badge de contador (lado derecho)
   - Botón de logout (lado derecho)

2. WHEN el admin hace clic en su nombre/avatar THEN el sistema SHALL mostrar un dropdown con opciones:
   - Ver perfil
   - Configuración
   - Cerrar sesión

3. WHEN el admin hace clic en notificaciones THEN el sistema SHALL mostrar un panel con las últimas notificaciones
4. WHEN el admin hace clic en logout THEN el sistema SHALL cerrar sesión y redirigir a `/login`

### Requirement 4: Dashboard Page

**User Story:** Como administrador, quiero ver un dashboard con métricas clave del sistema, para tener una visión general del estado del negocio.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin` o `/admin/dashboard` THEN el sistema SHALL mostrar:
   - Cards con métricas principales (usuarios totales, productos, categorías, pedidos)
   - Gráfico de ventas recientes
   - Lista de últimos pedidos
   - Lista de productos con bajo stock

2. WHEN las métricas se cargan THEN el sistema SHALL mostrar un skeleton loader durante la carga
3. WHEN hay un error al cargar datos THEN el sistema SHALL mostrar un mensaje de error amigable
4. WHEN el admin hace clic en una métrica THEN el sistema SHALL navegar a la sección correspondiente

### Requirement 5: Users Management Page

**User Story:** Como administrador, quiero gestionar usuarios del sistema, para poder crear, editar, eliminar y cambiar roles de usuarios.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin/users` THEN el sistema SHALL mostrar:
   - Tabla con lista de usuarios (email, nombre, rol, estado, fecha de creación)
   - Botón "Crear nuevo usuario"
   - Filtros (por rol, por estado)
   - Búsqueda por email o nombre
   - Paginación

2. WHEN el admin hace clic en "Crear nuevo usuario" THEN el sistema SHALL abrir un modal con formulario de creación
3. WHEN el admin hace clic en "Editar" en un usuario THEN el sistema SHALL abrir un modal con formulario de edición
4. WHEN el admin hace clic en "Eliminar" en un usuario THEN el sistema SHALL mostrar un modal de confirmación
5. WHEN el formulario se envía con datos válidos THEN el sistema SHALL crear/actualizar el usuario y actualizar la tabla
6. WHEN el formulario tiene errores de validación THEN el sistema SHALL mostrar mensajes de error específicos

### Requirement 6: Products Management Page

**User Story:** Como administrador, quiero gestionar productos del catálogo, para poder crear, editar, eliminar y organizar productos.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin/products` THEN el sistema SHALL mostrar:
   - Tabla con lista de productos (imagen, nombre, categoría, precio, stock, estado)
   - Botón "Crear nuevo producto"
   - Filtros (por categoría, por stock, por precio)
   - Búsqueda por nombre
   - Paginación

2. WHEN el admin hace clic en "Crear nuevo producto" THEN el sistema SHALL navegar a `/admin/products/new`
3. WHEN el admin hace clic en "Editar" en un producto THEN el sistema SHALL navegar a `/admin/products/:id/edit`
4. WHEN el admin hace clic en "Eliminar" en un producto THEN el sistema SHALL mostrar un modal de confirmación
5. WHEN el formulario de producto se envía THEN el sistema SHALL validar todos los campos requeridos
6. WHEN la imagen se sube THEN el sistema SHALL mostrar una preview antes de guardar

### Requirement 7: Categories Management Page

**User Story:** Como administrador, quiero gestionar categorías de productos con jerarquía, para organizar el catálogo de manera estructurada.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin/categories` THEN el sistema SHALL mostrar:
   - Vista de lista o vista de árbol (toggle)
   - Botón "Crear nueva categoría"
   - Búsqueda por nombre
   - Filtros (activas/inactivas)

2. WHEN está en vista de lista THEN el sistema SHALL mostrar tabla con categorías y su jerarquía
3. WHEN está en vista de árbol THEN el sistema SHALL mostrar estructura jerárquica expandible
4. WHEN el admin crea una categoría THEN el sistema SHALL permitir seleccionar categoría padre
5. WHEN el admin arrastra una categoría THEN el sistema SHALL permitir reordenar o cambiar de padre

### Requirement 8: Orders Management Page

**User Story:** Como administrador, quiero gestionar pedidos de clientes, para poder ver, actualizar estados y procesar pedidos.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin/orders` THEN el sistema SHALL mostrar:
   - Tabla con lista de pedidos (ID, cliente, fecha, total, estado)
   - Filtros (por estado, por fecha)
   - Búsqueda por ID o cliente
   - Paginación

2. WHEN el admin hace clic en un pedido THEN el sistema SHALL mostrar detalles completos del pedido
3. WHEN el admin cambia el estado de un pedido THEN el sistema SHALL actualizar el estado y notificar al cliente
4. WHEN el admin hace clic en "Ver detalles" THEN el sistema SHALL mostrar productos, cantidades, precios y dirección de envío

### Requirement 9: Roles & Permissions Management Page

**User Story:** Como administrador, quiero gestionar roles y permisos del sistema, para controlar qué acciones puede realizar cada tipo de usuario.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin/roles` THEN el sistema SHALL mostrar:
   - Lista de roles existentes (Admin, Moderator, User, Custom)
   - Botón "Crear nuevo rol"
   - Para cada rol: nombre, descripción, cantidad de usuarios, permisos asignados

2. WHEN el admin hace clic en un rol THEN el sistema SHALL mostrar:
   - Detalles del rol
   - Lista de permisos agrupados por módulo (Users, Products, Categories, Orders)
   - Checkboxes para activar/desactivar permisos
   - Lista de usuarios con ese rol

3. WHEN el admin crea un nuevo rol THEN el sistema SHALL:
   - Solicitar nombre y descripción
   - Permitir seleccionar permisos desde una lista
   - Validar que el nombre sea único
   - Crear el rol con los permisos seleccionados

4. WHEN el admin edita permisos de un rol THEN el sistema SHALL:
   - Mostrar todos los permisos disponibles agrupados por módulo
   - Permitir seleccionar/deseleccionar permisos
   - Guardar cambios y aplicarlos inmediatamente a usuarios con ese rol

5. WHEN el admin intenta eliminar un rol THEN el sistema SHALL:
   - Verificar que no haya usuarios con ese rol
   - Mostrar confirmación si hay usuarios
   - Sugerir reasignar usuarios a otro rol antes de eliminar

6. WHEN se muestran permisos THEN el sistema SHALL agruparlos por módulo:
   - **Users**: `users:read`, `users:write`, `users:delete`
   - **Products**: `products:read`, `products:write`, `products:delete`
   - **Categories**: `categories:read`, `categories:write`, `categories:delete`
   - **Orders**: `orders:read`, `orders:write`, `orders:delete`, `orders:cancel`
   - **Settings**: `settings:read`, `settings:write`
   - **Roles**: `roles:read`, `roles:write`, `roles:delete`

7. WHEN el admin asigna un rol a un usuario THEN el sistema SHALL:
   - Actualizar los permisos del usuario inmediatamente
   - Invalidar tokens JWT existentes (opcional)
   - Notificar al usuario del cambio de rol

### Requirement 10: Settings Page

**User Story:** Como administrador, quiero configurar ajustes del sistema, para personalizar el comportamiento de la aplicación.

#### Acceptance Criteria

1. WHEN el admin accede a `/admin/settings` THEN el sistema SHALL mostrar:
   - Configuración general (nombre del sitio, logo, descripción)
   - Configuración de email (SMTP, plantillas)
   - Configuración de pagos (métodos de pago, API keys)
   - Configuración de envío (zonas, tarifas)

2. WHEN el admin actualiza una configuración THEN el sistema SHALL validar los datos antes de guardar
3. WHEN se guardan cambios THEN el sistema SHALL mostrar un mensaje de confirmación
4. WHEN hay errores THEN el sistema SHALL mostrar mensajes de error específicos

### Requirement 10: Authentication Flow

**User Story:** Como usuario, quiero un flujo de autenticación claro, para saber dónde debo ir después de iniciar sesión según mi rol.

#### Acceptance Criteria

1. WHEN un usuario hace login exitoso AND su rol es "admin" THEN el sistema SHALL redirigir a `/admin/dashboard`
2. WHEN un usuario hace login exitoso AND su rol es "user" THEN el sistema SHALL redirigir a `/` (home)
3. WHEN un usuario no autenticado intenta acceder a `/admin/*` THEN el sistema SHALL redirigir a `/login`
4. WHEN un usuario con rol "user" intenta acceder a `/admin/*` THEN el sistema SHALL mostrar página 403 (Forbidden)
5. WHEN un admin hace logout THEN el sistema SHALL limpiar tokens y redirigir a `/login`

### Requirement 11: Responsive Design

**User Story:** Como administrador, quiero usar el panel admin desde cualquier dispositivo, para poder gestionar el sistema desde móvil o tablet.

#### Acceptance Criteria

1. WHEN la pantalla es >= 1024px THEN el sistema SHALL mostrar sidebar expandido por defecto
2. WHEN la pantalla es < 1024px AND >= 768px THEN el sistema SHALL mostrar sidebar colapsado con iconos
3. WHEN la pantalla es < 768px THEN el sistema SHALL ocultar sidebar y mostrar botón hamburguesa
4. WHEN el admin hace clic en hamburguesa THEN el sistema SHALL mostrar sidebar como overlay
5. WHEN el admin hace clic fuera del sidebar en móvil THEN el sistema SHALL cerrar el sidebar

### Requirement 12: Loading States & Error Handling

**User Story:** Como administrador, quiero ver estados de carga claros y mensajes de error útiles, para entender qué está pasando en el sistema.

#### Acceptance Criteria

1. WHEN se cargan datos THEN el sistema SHALL mostrar skeleton loaders o spinners
2. WHEN hay un error de red THEN el sistema SHALL mostrar mensaje "Error de conexión. Intenta de nuevo."
3. WHEN hay un error 401 THEN el sistema SHALL redirigir a login
4. WHEN hay un error 403 THEN el sistema SHALL mostrar página "No tienes permisos"
5. WHEN hay un error 500 THEN el sistema SHALL mostrar mensaje "Error del servidor. Contacta soporte."
6. WHEN una operación es exitosa THEN el sistema SHALL mostrar toast de confirmación

### Requirement 13: Permissions & Role-Based Access

**User Story:** Como sistema, quiero verificar permisos en cada acción, para asegurar que solo usuarios autorizados puedan realizar operaciones sensibles.

#### Acceptance Criteria

1. WHEN se renderiza una página admin THEN el sistema SHALL verificar que el usuario tenga rol "admin" o "moderator"
2. WHEN se muestra un botón de acción THEN el sistema SHALL verificar permisos antes de mostrarlo
3. WHEN se envía una petición al backend THEN el sistema SHALL incluir token JWT en headers
4. WHEN el token expira THEN el sistema SHALL intentar refrescar automáticamente
5. IF el refresh falla THEN el sistema SHALL redirigir a login

### Requirement 14: Search & Filters

**User Story:** Como administrador, quiero buscar y filtrar datos en todas las tablas, para encontrar rápidamente la información que necesito.

#### Acceptance Criteria

1. WHEN el admin escribe en el campo de búsqueda THEN el sistema SHALL filtrar resultados en tiempo real (debounced)
2. WHEN el admin selecciona un filtro THEN el sistema SHALL aplicar el filtro y actualizar la tabla
3. WHEN hay múltiples filtros activos THEN el sistema SHALL aplicar todos los filtros (AND)
4. WHEN el admin limpia filtros THEN el sistema SHALL mostrar todos los resultados
5. WHEN se aplican filtros THEN el sistema SHALL actualizar la URL con query params

### Requirement 15: Public Home Page Layout

**User Story:** Como visitante, quiero ver una página de inicio atractiva con productos destacados, para descubrir productos y navegar fácilmente por la tienda.

#### Acceptance Criteria

1. WHEN un visitante accede a `/` THEN el sistema SHALL mostrar:
   - Hero section con imagen destacada y CTA principal
   - Sección de categorías destacadas (4-6 categorías principales)
   - Sección de productos destacados o más vendidos
   - Sección de beneficios (envío gratis, garantía, etc.)
   - Newsletter signup
   - Footer con enlaces legales y redes sociales

2. WHEN el visitante hace clic en una categoría destacada THEN el sistema SHALL navegar a `/categories/:slug`
3. WHEN el visitante hace clic en un producto THEN el sistema SHALL navegar a `/products/:id`
4. WHEN el visitante hace scroll THEN el sistema SHALL cargar secciones con animaciones suaves
5. WHEN la página carga THEN el sistema SHALL optimizar imágenes y lazy-load contenido below the fold

### Requirement 16: Product Detail Page Layout

**User Story:** Como cliente, quiero ver detalles completos de un producto, para tomar una decisión de compra informada.

#### Acceptance Criteria

1. WHEN un cliente accede a `/products/:id` THEN el sistema SHALL mostrar:
   - Galería de imágenes del producto (con zoom y thumbnails)
   - Nombre del producto
   - Precio actual y precio anterior (si hay descuento)
   - Indicador de stock disponible
   - Descripción completa del producto
   - Especificaciones técnicas (si aplica)
   - Botón "Agregar al carrito"
   - Selector de cantidad
   - Productos relacionados o similares

2. WHEN el cliente hace clic en una imagen THEN el sistema SHALL mostrar imagen en tamaño completo
3. WHEN el cliente cambia la cantidad THEN el sistema SHALL validar contra stock disponible
4. WHEN el cliente hace clic en "Agregar al carrito" THEN el sistema SHALL:
   - Agregar producto al carrito
   - Mostrar confirmación visual
   - Actualizar contador del carrito en header

5. WHEN el producto está sin stock THEN el sistema SHALL:
   - Deshabilitar botón de agregar al carrito
   - Mostrar mensaje "Sin stock"
   - Ofrecer opción "Notificarme cuando esté disponible"

### Requirement 17: Checkout Flow Layout

**User Story:** Como cliente, quiero un proceso de checkout claro y simple, para completar mi compra rápidamente.

#### Acceptance Criteria

1. WHEN un cliente accede a `/checkout` THEN el sistema SHALL mostrar proceso en pasos:
   - Paso 1: Revisión del carrito
   - Paso 2: Información de envío
   - Paso 3: Método de pago
   - Paso 4: Confirmación

2. WHEN el cliente está en Paso 1 (Carrito) THEN el sistema SHALL mostrar:
   - Lista de productos con imagen, nombre, cantidad, precio
   - Botón para cambiar cantidad
   - Botón para eliminar producto
   - Subtotal, envío, total
   - Botón "Continuar al envío"

3. WHEN el cliente está en Paso 2 (Envío) THEN el sistema SHALL mostrar:
   - Formulario de dirección de envío
   - Opciones de método de envío con precios
   - Botón "Continuar al pago"
   - Breadcrumb mostrando paso actual

4. WHEN el cliente está en Paso 3 (Pago) THEN el sistema SHALL mostrar:
   - Opciones de método de pago (tarjeta, PayPal, etc.)
   - Formulario de pago seguro
   - Resumen del pedido
   - Botón "Confirmar pedido"

5. WHEN el cliente completa el pago THEN el sistema SHALL:
   - Mostrar página de confirmación con número de pedido
   - Enviar email de confirmación
   - Limpiar el carrito
   - Ofrecer botón "Ver mi pedido"

6. WHEN el cliente no está autenticado en checkout THEN el sistema SHALL:
   - Ofrecer opción de "Continuar como invitado"
   - Ofrecer opción de "Crear cuenta" o "Iniciar sesión"
   - Guardar carrito si crea cuenta

### Requirement 18: User Dashboard (Customer)

**User Story:** Como cliente registrado, quiero ver mi dashboard personal, para gestionar mis pedidos y perfil.

#### Acceptance Criteria

1. WHEN un cliente accede a `/dashboard` THEN el sistema SHALL mostrar:
   - Sidebar con opciones:
     - Mi perfil
     - Mis pedidos
     - Direcciones guardadas
     - Métodos de pago
     - Wishlist (opcional)
   - Área principal con contenido de la sección seleccionada

2. WHEN el cliente está en "Mis pedidos" THEN el sistema SHALL mostrar:
   - Lista de pedidos con fecha, total, estado
   - Filtros por estado (pendiente, enviado, entregado)
   - Botón "Ver detalles" para cada pedido

3. WHEN el cliente hace clic en un pedido THEN el sistema SHALL mostrar:
   - Detalles completos del pedido
   - Productos ordenados
   - Dirección de envío
   - Estado de tracking
   - Botón "Cancelar pedido" (si aplica)

4. WHEN el cliente está en "Mi perfil" THEN el sistema SHALL mostrar:
   - Formulario con datos personales
   - Opción de cambiar contraseña
   - Botón "Guardar cambios"

### Requirement 19: Responsive Navigation Header

**User Story:** Como usuario, quiero una navegación clara en el header, para acceder fácilmente a todas las secciones de la tienda.

#### Acceptance Criteria

1. WHEN se renderiza el header público THEN el sistema SHALL mostrar:
   - Logo (lado izquierdo)
   - Barra de búsqueda (centro)
   - Iconos de: Usuario, Wishlist, Carrito (lado derecho)
   - Menú de categorías principales (debajo o dropdown)

2. WHEN el usuario hace clic en el icono de usuario THEN el sistema SHALL mostrar dropdown con:
   - "Iniciar sesión" (si no está autenticado)
   - "Mi cuenta" (si está autenticado)
   - "Mis pedidos" (si está autenticado)
   - "Cerrar sesión" (si está autenticado)

3. WHEN el usuario hace clic en el carrito THEN el sistema SHALL:
   - Mostrar mini-cart con productos agregados
   - Mostrar total
   - Botón "Ver carrito completo"
   - Botón "Ir al checkout"

4. WHEN la pantalla es < 768px THEN el sistema SHALL:
   - Colapsar menú en hamburguesa
   - Mostrar solo iconos esenciales
   - Hacer búsqueda expandible

### Requirement 20: Footer Layout

**User Story:** Como visitante, quiero ver información importante en el footer, para acceder a enlaces legales y contacto.

#### Acceptance Criteria

1. WHEN se renderiza el footer THEN el sistema SHALL mostrar:
   - Columna 1: Sobre nosotros, misión, contacto
   - Columna 2: Enlaces rápidos (categorías, productos)
   - Columna 3: Ayuda (FAQ, envíos, devoluciones)
   - Columna 4: Newsletter signup
   - Fila inferior: Copyright, términos, privacidad, redes sociales

2. WHEN el usuario hace clic en un enlace del footer THEN el sistema SHALL navegar a la página correspondiente
3. WHEN el usuario se suscribe al newsletter THEN el sistema SHALL validar email y mostrar confirmación

### Requirement 21: Bulk Actions

**User Story:** Como administrador, quiero realizar acciones en múltiples elementos a la vez, para ser más eficiente en la gestión.

#### Acceptance Criteria

1. WHEN el admin selecciona múltiples items en una tabla THEN el sistema SHALL mostrar barra de acciones en lote
2. WHEN el admin hace clic en "Eliminar seleccionados" THEN el sistema SHALL mostrar confirmación con cantidad
3. WHEN el admin confirma acción en lote THEN el sistema SHALL ejecutar la acción en todos los items seleccionados
4. WHEN hay errores en algunos items THEN el sistema SHALL mostrar resumen de éxitos y fallos
5. WHEN la acción se completa THEN el sistema SHALL actualizar la tabla y limpiar selección
