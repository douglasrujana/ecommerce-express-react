# Plan de Implementación y Casos de Uso: Autenticación con Clerk

## 1. Objetivo

Integrar **Clerk** como proveedor de autenticación y gestión de usuarios para el MVP de nuestro E-commerce. El objetivo es tener un sistema de autenticación robusto, seguro y rápido de implementar, aprovechando las herramientas que ofrece Clerk.

## 2. ¿Por qué Clerk?

- **Velocidad de Desarrollo**: Ofrece componentes de UI listos para usar (`<SignIn/>`, `<SignUp/>`, `<UserButton/>`) que nos ahorran semanas de trabajo.
- **Seguridad**: Delega la complejidad de la autenticación (manejo de contraseñas, tokens, sesiones) a un servicio especializado.
- **Experiencia de Usuario**: Proporciona flujos de autenticación modernos, incluyendo inicio de sesión con redes sociales (Google, Facebook, etc.) y sin contraseña (magic links).
- **Gestión de Usuarios**: Ofrece un dashboard centralizado para ver y administrar todos los usuarios de la aplicación.

## 3. Plan de Implementación

La implementación se divide en dos partes: Backend (Express.js) y Frontend (React).

### Backend (Express.js)

El rol del backend es **validar las sesiones** de los usuarios que ya han sido autenticados por Clerk en el frontend.

1.  **Instalación del SDK de Clerk:**
    ```bash
    npm install @clerk/clerk-sdk-node
    ```

2.  **Configuración de Variables de Entorno:**
    En el archivo `.env` del servidor, añadiremos las claves secretas proporcionadas por el dashboard de Clerk.
    ```
    CLERK_SECRET_KEY="sk_..."
    ```

3.  **Crear Middleware de Autenticación:**
    Crearemos un middleware que utilizará el SDK de Clerk para verificar el JWT que el frontend enviará en cada petición. Este middleware protegerá las rutas que requieran que el usuario esté autenticado.

    *   **Lógica del Middleware**:
        *   Extraer el token de la cabecera `Authorization`.
        *   Usar `clerkClient.authenticateRequest()` para validar el token.
        *   Si el token es válido, se añade la información del usuario al objeto `request` y se permite el paso a la ruta solicitada.
        *   Si no es válido, se devuelve un error `401 Unauthorized`.

4.  **Proteger Rutas del API:**
    Aplicaremos el middleware a todas las rutas que lo necesiten. Por ejemplo:
    *   `POST /api/orders` (Crear un pedido)
    *   `GET /api/users/me/profile` (Ver perfil de usuario)
    *   `PUT /api/cart` (Actualizar carrito de compras)

### Frontend (React)

El frontend se encargará de mostrar los formularios de inicio de sesión/registro y de gestionar el estado de la sesión del usuario.

1.  **Instalación del SDK de Clerk:**
    ```bash
    npm install @clerk/clerk-react
    ```

2.  **Configuración de Variables de Entorno:**
    En el archivo `.env` del cliente, añadiremos la clave pública (Publishable Key).
    ```
    VITE_CLERK_PUBLISHABLE_KEY="pk_..."
    ```

3.  **Integrar el `ClerkProvider`:**
    En `main.tsx`, envolveremos toda la aplicación con el `ClerkProvider` para que toda la app tenga acceso al contexto de autenticación.

4.  **Crear Páginas de Autenticación:**
    Crearemos las rutas `/sign-in` y `/sign-up` y simplemente renderizaremos los componentes que nos da Clerk.
    *   Página de `SignIn`: Renderiza el componente `<SignIn />`.
    *   Página de `SignUp`: Renderiza el componente `<SignUp />`.

5.  **Implementar Rutas Protegidas:**
    Usaremos los componentes `<SignedIn>` y `<SignedOut>` de Clerk para definir qué se muestra si el usuario está autenticado o no. Las rutas que requieran autenticación se envolverán en `<SignedIn>`.

6.  **Gestionar la Sesión del Usuario:**
    *   **Botón de Usuario**: Añadiremos el componente `<UserButton />` en el Navbar. Este componente mostrará el avatar del usuario y un menú para gestionar su perfil y cerrar sesión.
    *   **Acceso a Datos del Usuario**: Usaremos el hook `useUser()` para obtener la información del usuario logueado (nombre, email, etc.) y mostrarla en la UI.
    *   **Peticiones al API**: El SDK de Clerk interceptará automáticamente las peticiones `fetch` y les añadirá el JWT en la cabecera `Authorization` para que el backend pueda validarlas.

## 4. Casos de Uso (Flujo de Usuario)

1.  **Registro de un Nuevo Usuario:**
    *   El usuario visita `tudominio.com/sign-up`.
    *   Se muestra el formulario de Clerk. El usuario puede registrarse con email y contraseña o usando un proveedor social como Google.
    *   Clerk gestiona la validación, creación del usuario y el inicio de sesión automático.
    *   El usuario es redirigido a la página principal ya autenticado.

2.  **Inicio de Sesión:**
    *   Un usuario existente visita `tudominio.com/sign-in`.
    *   Se muestra el formulario de inicio de sesión de Clerk.
    *   El usuario introduce sus credenciales. Clerk las valida.
    *   El SDK de Clerk almacena el token de sesión de forma segura en el navegador. El usuario es redirigido a la página principal.

3.  **Acceso a una Página Protegida (Ej: Perfil):**
    *   El usuario hace clic en "Mi Perfil".
    *   La aplicación intenta acceder a la ruta `/profile`.
    *   El frontend, usando los hooks de Clerk, comprueba que el usuario está autenticado.
    *   Se realiza una petición a `GET /api/users/me/profile`. El SDK adjunta el token.
    *   El middleware del backend valida el token, procesa la solicitud y devuelve los datos del perfil.
    *   Si el usuario no estuviera autenticado, sería redirigido a `/sign-in`.

4.  **Cierre de Sesión:**
    *   El usuario hace clic en el `<UserButton />` en el Navbar y selecciona "Cerrar Sesión".
    *   El SDK de Clerk elimina la sesión del navegador y notifica a Clerk para invalidar el token.
    *   El usuario es ahora tratado como un invitado y pierde el acceso a las rutas protegidas.
