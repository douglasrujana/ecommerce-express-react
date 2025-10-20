# Catálogo de Endpoints del API para el MVP

Este documento define todas las rutas del API que se construirán para el backend, siguiendo la arquitectura definida en `patron-crud-api.md`.

---

## Autenticación

La autenticación (registro, inicio de sesión, gestión de perfil) es manejada por **Clerk**. El backend solo valida los tokens JWT generados por Clerk usando un middleware en las rutas protegidas.

---

## Endpoints de Usuarios (Users)

Estos endpoints gestionan los datos de los usuarios en nuestra base de datos local, que se sincroniza con Clerk.

- **`GET /api/users/me`**
  - **Descripción**: Obtiene el perfil del usuario actualmente autenticado desde nuestra base de datos (incluyendo su rol, historial de pedidos, etc.).
  - **Acceso**: Protegido (Cualquier usuario autenticado).

- **`GET /api/users`**
  - **Descripción**: Lista todos los usuarios registrados en el sistema.
  - **Acceso**: Protegido (Solo Admins).

- **`PUT /api/users/:id/role`**
  - **Descripción**: Modifica el rol de un usuario (ej. para hacerlo administrador).
  - **Body**: `{ "isAdmin": true }`
  - **Acceso**: Protegido (Solo Admins).

---

## Endpoints de Productos (Products)

- **`GET /api/products`**
  - **Descripción**: Lista todos los productos. Soporta filtros (por categoría) y paginación.
  - **Query Params**: `?page=1&limit=10&category=ropa`
  - **Acceso**: Público.

- **`GET /api/products/:id`**
  - **Descripción**: Obtiene un solo producto por su ID.
  - **Acceso**: Público.

- **`POST /api/products`**
  - **Descripción**: Crea un nuevo producto.
  - **Acceso**: Protegido (Solo Admins).

- **`PUT /api/products/:id`**
  - **Descripción**: Actualiza los detalles de un producto existente.
  - **Acceso**: Protegido (Solo Admins).

- **`DELETE /api/products/:id`**
  - **Descripción**: Elimina un producto.
  - **Acceso**: Protegido (Solo Admins).

---

## Endpoints de Categorías (Categories)

- **`GET /api/categories`**
  - **Descripción**: Lista todas las categorías de productos.
  - **Acceso**: Público.

- **`POST /api/categories`**
  - **Descripción**: Crea una nueva categoría.
  - **Acceso**: Protegido (Solo Admins).

- **`PUT /api/categories/:id`**
  - **Descripción**: Actualiza el nombre de una categoría.
  - **Acceso**: Protegido (Solo Admins).

---

## Endpoints de Órdenes (Orders)

- **`POST /api/orders/checkout`**
  - **Descripción**: Inicia el proceso de pago y crea una nueva orden a partir del carrito del usuario.
  - **Acceso**: Protegido (Cualquier usuario autenticado).

- **`GET /api/orders`**
  - **Descripción**: Lista todas las órdenes del sistema (para el panel de administración).
  - **Acceso**: Protegido (Solo Admins).

- **`GET /api/orders/me`**
  - **Descripción**: Obtiene el historial de órdenes del usuario actualmente autenticado.
  - **Acceso**: Protegido (Cualquier usuario autenticado).

- **`GET /api/orders/:id`**
  - **Descripción**: Obtiene el detalle de una orden específica.
  - **Acceso**: Protegido (El usuario dueño de la orden o un Admin).
