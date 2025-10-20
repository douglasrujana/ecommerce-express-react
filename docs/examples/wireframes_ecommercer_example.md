📦 / (Home)
├── 🧭 Navbar
│   ├── Logo
│   ├── Categorías (dropdown)
│   ├── Buscar productos
│   ├── Login / Registro
│   └── Carrito (icono con contador)

├── 🖼️ Hero Section
│   └── Banner destacado / promociones

├── 🗂️ Categorías destacadas
│   └── Grid de 3–6 bloques con imagen + nombre

├── 🛍️ Productos destacados
│   └── Cards con imagen, nombre, precio, botón "Agregar"

├── 📣 CTA / Newsletter
│   └── Formulario simple + beneficios

└── 📜 Footer
    ├── Enlaces legales
    ├── Redes sociales
    └── Info de contacto

# 🧑‍💼 /usuarios

├── /login
│   └── Formulario con validación Zod
├── /register
│   └── Formulario con campos: nombre, email, contraseña
├── /profile
│   └── Panel con pedidos, datos personales, dirección


# 🗂️ /categorias
├── /categorias
│   └── Grid de categorías con imagen + descripción
├── /categorias/:slug
│   └── Listado de productos filtrados por categoría

# 🛒 /productos
├── /productos
│   └── Filtros (precio, categoría, rating) + grid de cards
├── /productos/:id
│   └── Página de detalle con galería, descripción, stock

# 💳 /checkout
├── /carrito
│   └── Tabla con productos, cantidad, subtotal
├── /checkout
│   └── Formulario de envío + método de pago
├── /confirmacion
│   └── Resumen del pedido + número de orden

📦 /dashboard
├── 🏠 Inicio
│   └── Resumen de actividad (productos creados, stock bajo, etc.)

├── 📦 Productos
│   ├── Listar productos
│   ├── Crear nuevo producto
│   ├── Editar producto
│   └── Filtros por categoría, stock, precio

├── 🗂️ Categorías
│   ├── Ver categorías
│   └── Asignar categoría a producto

├── 📊 Reportes (limitado)
│   └── Stock bajo / productos sin categoría

└── 🔒 Perfil
    ├── Ver datos personales
    └── Cerrar sesión


Claims JWT: role: 'editor', permissions: ['create:product', 'read:category']

Middleware de acceso: cada módulo verifica permisos antes de renderizar

Layout desacoplado: el menú se genera dinámicamente según el rol