# Plan de Desarrollo: MVP E-commerce

Este documento describe el plan técnico y estratégico para construir el MVP (Producto Mínimo Viable) de la aplicación de e-commerce.

## Stack Tecnológico
### Stack del MVP
- **Frontend**: React, Vite, TypeScript, TanStack Query, Zustand (para el carrito), TailwindCSS.
- **Backend**: Node.js, Express, TypeScript.
- **Base de Datos**: MySQL.
- **ORM**: Prisma.
- **Autenticación y Autorización**: Clerk.
- **Validación**: Zod (para tipos compartidos y validación de API).
- **Testing**: Vitest.

### Consideraciones a Futuro
- **Bases de Datos NoSQL**: Se podría incorporar **MongoDB** para casos de uso específicos como logging avanzado, analíticas, o contenido generado por usuarios que no requiera un esquema relacional estricto.
- **Caching**: Se podría implementar **Redis** para cachear sesiones, consultas frecuentes a la base de datos o resultados de APIs, mejorando significativamente el rendimiento.

## Definiciones Técnicas
1.  **Variables de Entorno (`.env`)**: La configuración de la aplicación se gestionará con archivos `.env`.
    -   **Ejemplo para `server/.env`**:
        '''
        DATABASE_URL="mysql://USER:PASSWORD@HOST:PORT/DATABASE"
        CLERK_SECRET_KEY="sk_test_..."
        '''
2.  **Estrategia de Pruebas (Testing)**:
    -   **Definition of Done (DoD)**: Una feature o endpoint no se considera completo sin pruebas que lo validen. Para el MVP, el foco será:
        -   **Backend**: Pruebas de integración para cada endpoint de la API.
        -   **Frontend**: Pruebas unitarias para lógica de negocio compleja y E2E con Playwright para flujos críticos.
3.  **Manejo de Errores Consistente**:
    -   Se implementará un middleware de errores global en Express para estandarizar las respuestas de error de la API.
    -   **Formato de Error**: `{"error": {"message": "Mensaje descriptivo", "code": "CODIGO_ERROR"}}`

## Arquitectura y Convenciones
Se adoptará un enfoque híbrido basado en **Clean Architecture** y **Feature-Sliced Design** para promover un código desacoplado, mantenible y escalable.

- **Backend (Server):** La lógica de negocio se organizará en "slices" o funcionalidades (ej. `products`, `orders`). Cada slice contendrá sus propias rutas, controladores, servicios y lógica de acceso a datos, manteniendo la separación de responsabilidades.
- **Frontend (Client):** La interfaz de usuario se dividirá en capas y features, facilitando la reutilización de componentes y la gestión del estado.

### Estructura de Carpetas del Backend (`server`)
'''
server/
├── prisma/
│   ├── schema.prisma      # Define los modelos de la base de datos
│   └── seed.ts            # Script para poblar la BD con datos de prueba
├── src/
│   ├── features/          # Directorio principal para las funcionalidades
│   │   ├── products/
│   │   │   ├── product.routes.ts
│   │   │   ├── product.controller.ts
│   │   │   ├── product.service.ts
│   │   │   └── product.validation.ts
│   │   └── orders/
│   │       ├── order.routes.ts
│   │       ├── order.controller.ts
│   │       └── ...
│   ├── middlewares/
│   │   ├── auth.middleware.ts   # Middleware para validar sesión con Clerk
│   │   └── error.middleware.ts  # Middleware global para manejo de errores
│   ├── config/              # Variables de entorno, configuración de BD
│   └── app.ts               # Configuración principal de Express (rutas, middlewares)
├── .env
├── package.json
└── tsconfig.json
'''

### Estructura de Carpetas del Frontend (`client`)
'''
client/
├── src/
│   ├── pages/               # Componentes de página (ej. HomePage, ProductPage)
│   │   ├── HomePage.tsx
│   │   └── ProductDetailPage.tsx
│   ├── components/
│   │   ├── layout/          # Componentes de estructura (Navbar, Footer)
│   │   └── ui/              # Componentes de UI reutilizables (Button, Card)
│   ├── features/
│   │   ├── product-list/    # Lógica y componentes para listar productos
│   │   └── shopping-cart/   # Lógica y componentes para el carrito de compras
│   ├── services/
│   │   └── api.ts           # Cliente HTTP para conectar con el backend
│   ├── hooks/               # Hooks reutilizables
│   ├── store/
│   │   └── cart.store.ts    # Store de Zustand para el estado del carrito
│   ├── App.tsx
│   └── main.tsx
├── .env
├── package.json
└── tsconfig.json
'''

## Fase 1: Fundamentos y Backend (Server)
1.  **Configuración de Prisma y Base de Datos:**
    -   Ajustar `schema.prisma` para definir los modelos: `User`, `Product`, `Category`, `Order`, `OrderItem` con sus relaciones.
    -   Ejecutar `npx prisma migrate dev --name "initial-schema"`.
2.  **Autenticación y Sincronización de Usuarios:**
    -   Integrar Clerk y crear un webhook (`POST /api/users/sync`) para añadir usuarios de Clerk a la tabla `User`.
3.  **Implementación de Módulos/Features (Endpoints de API):**
    -   **Módulo de Productos (Público):** `GET /api/products`, `GET /api/products/:id`.
    -   **Módulo de Categorías (Público):** `GET /api/categories`.
    -   **Módulo de Administración (Protegido):** CRUD completo para `Product` y `Category`.
4.  **Seed de la Base de Datos:**
    -   Poblar la base de datos con datos de prueba (categorías, productos) usando `prisma/seed.ts`.

## Fase 2: Desarrollo del Frontend (Client)
1.  **Estructura Base y Layout:**
    -   Configurar el layout principal (`Navbar`, `Footer`) y el sistema de ruteo.
2.  **Módulos de Frontend:**
    -   **Módulo de Visualización de Productos:**
        -   Crear la página de inicio para listar productos.
        -   Crear la página de detalle de producto.
        -   Integrar con la API usando TanStack Query.
    -   **Módulo de Autenticación:**
        -   Integrar los componentes de Clerk para los flujos de `Sign In` y `Sign Up`.
        -   Mostrar el estado del usuario (`<UserButton>`).
    -   **Módulo de Carrito de Compras:**
        -   Implementar el store de Zustand (`cart.store.ts`).
        -   Añadir lógica para "Añadir al carrito" en las vistas de producto.
        -   Crear la página del carrito (`/cart`).

## Fase 3: Flujo de Compra y Pruebas
1.  **Módulo de Órdenes (Backend):**
    -   Crear el endpoint `POST /api/orders/checkout` para procesar una nueva orden.
    -   Crear el endpoint `GET /api/orders/my-history` para ver el historial de compras.
2.  **Módulo de Checkout (Frontend):**
    -   Crear la página de checkout que llama a la API para finalizar la compra.
    -   Crear la página de "Mis Pedidos" para mostrar el historial.
3.  **Pruebas E2E (End-to-End):**
    -   Crear al menos un script de Playwright que simule el flujo completo: el usuario busca un producto, lo añade al carrito, inicia sesión y completa la compra.