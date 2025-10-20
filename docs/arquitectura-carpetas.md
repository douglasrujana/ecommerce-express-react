# Arquitectura y Estructura de Carpetas

Este documento define la estructura de carpetas para el **Backend (Server)** y el **Frontend (Client)**, basada en los principios de Arquitectura Limpia y Feature-Sliced Design (FSD). El objetivo es tener un proyecto organizado, mantenible y escalable.

---

## Backend (Server)

Para el backend, seguiremos la arquitectura orientada a funcionalidades (features) que ya se detalló en `patron-crud-api.md`. Cada funcionalidad de negocio (Users, Products, etc.) tendrá su propio directorio encapsulando toda su lógica.

```
server/
└── src/
    ├── features/
    │   ├── users/
    │   │   ├── user.routes.ts      # Rutas de Express para usuarios
    │   │   ├── user.controller.ts  # Orquestador que maneja req/res
    │   │   ├── user.service.ts     # Lógica de negocio pura
    │   │   ├── user.validation.ts  # Esquemas de validación con Zod
    │   │   └── user.types.ts       # Tipos y interfaces de TypeScript
    │   ├── products/
    │   │   ├── product.routes.ts
    │   │   ├── product.controller.ts
    │   │   ├── product.service.ts
    │   │   └── product.validation.ts
    │   ├── categories/
    │   │   └── ... (sigue la misma estructura)
    │   └── orders/
    │       └── ... (sigue la misma estructura)
    │
    ├── middlewares/
    │   ├── auth.middleware.ts      # Middleware para validar el token de Clerk
    │   ├── error.handler.ts      # Middleware central para manejar errores
    │   └── validate.middleware.ts  # Middleware genérico para usar Zod
    │
    ├── config/
    │   └── index.ts                # Carga y exporta variables de entorno
    │
    ├── utils/
    │   └── logger.ts               # Utilidades compartidas (ej. logger)
    │
    ├── app.ts                      # Configuración central de Express (middlewares, rutas)
    └── index.ts                    # Punto de entrada: inicia el servidor

```

### Principios Clave del Backend:

1.  **Aislamiento**: Cada `feature` es un módulo casi independiente.
2.  **Flujo de Petición Claro**: La petición fluye desde `routes` -> `middleware` -> `controller` -> `service`.
3.  **Lógica de Negocio Aislada**: El `service` no sabe nada sobre Express (`req`, `res`). Es código puro y reutilizable.

---

## Frontend (Client)

Para el frontend en React, adoptaremos un enfoque híbrido que combina la estructura de carpetas existente con los principios de **Feature-Sliced Design**. Agruparemos el código por **tipo de archivo** en la raíz (`components`, `hooks`, `pages`), pero dentro de ellos, agruparemos por **funcionalidad**.
**flujo** Flujo claro: Page → Component → Hook → Service → API
**Cuando aprendes React, naturalmente piensas:**
"Necesito una página" → pages/HomePage.tsx
"Necesito un componente" → components/products/ProductCard.tsx
"Necesito manejar estado" → hooks/useProducts.ts
"Necesito datos del servidor" → services/products.api.ts
```
client/
└── src/
    ├── pages/
    │   ├── HomePage.tsx
    │   ├── ProductDetailPage.tsx
    │   ├── CartPage.tsx
    │   ├── CheckoutPage.tsx
    │   ├── ProfilePage.tsx
    │   ├── SignInPage.tsx          # Página para el <SignIn /> de Clerk
    │   └── SignUpPage.tsx          # Página para el <SignUp /> de Clerk
    │
    ├── components/
    │   ├── products/
    │   │   ├── ProductCard.tsx       # Muestra un producto en una lista
    │   │   ├── ProductList.tsx       # Renderiza una lista de ProductCard
    │   │   └── ProductFilter.tsx     # Filtros para buscar productos
    │   ├── cart/
    │   │   ├── AddToCartButton.tsx   # Botón para añadir al carrito
    │   │   ├── CartItem.tsx          # Un item dentro del carrito
    │   │   └── CartSummary.tsx       # Resumen del total del carrito
    │   └── layout/
    │       ├── Navbar.tsx            # Barra de navegación principal
    │       ├── Footer.tsx            # Pie de página
    │       └── MainLayout.tsx        # Estructura de página (Navbar + Content + Footer)
    │
    ├── services/
    │   ├── api.ts                    # Configuración central de Axios o Fetch
    │   ├── products.api.ts           # Funciones para llamar a los endpoints de productos
    │   └── orders.api.ts             # Funciones para llamar a los endpoints de órdenes
    │
    ├── hooks/
    │   ├── useProducts.ts            # Hook para obtener y manejar el estado de los productos
    │   └── useCart.ts                # Hook para manejar el estado del carrito de compras
    │
    ├── context/
    │   └── CartProvider.tsx          # Contexto global para el estado del carrito
    │
    ├── types/
    │   ├── index.ts                  # Tipos globales (Product, Order, etc.)
    │
    ├── utils/
    │   └── formatPrice.ts            # Funciones de utilidad (ej. formatear precios)
    │
    ├── App.tsx                       # Define el enrutador principal (React Router)
    └── main.tsx                      # Punto de entrada: renderiza la App y los Providers (Clerk, etc.)

```

### Principios Clave del Frontend:

1.  **Páginas (Pages)**: Ensamblan componentes y layouts para formar una vista completa que corresponde a una URL.
2.  **Componentes por Feature**: Los componentes se agrupan por la funcionalidad a la que pertenecen (`products`, `cart`), lo que facilita encontrarlos y reutilizarlos.
3.  **Lógica de Estado en Hooks**: La lógica para manejar el estado y las llamadas al API se extrae a hooks personalizados (`useProducts`), manteniendo los componentes más limpios.
4.  **Servicios de API**: Las llamadas `fetch` o `axios` se centralizan en la carpeta `services`, separando la comunicación de red de la lógica de la UI.
