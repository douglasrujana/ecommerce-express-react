# Checklist de Calidad de Código (Nivel Senior)

Esta guía detalla los criterios de evaluación para cada archivo y módulo del proyecto. El objetivo es asegurar que el código no solo funcione, sino que sea robusto, mantenible, escalable y seguro, cumpliendo con los estándares de un ingeniero senior.

---

## 1. Arquitectura y Diseño

La base de un proyecto sólido. Un error aquí es costoso de arreglar.

-   **[ ] Separación de Responsabilidades (SoC):** ¿Está la lógica claramente dividida? (ej. `Controllers` solo para flujo de petición/respuesta, 
`Services` para lógica de negocio, 
`Repositories/Models` para acceso a datos).
-   **[ ] Principios SOLID:**
    -   **[ ] S (Single Responsibility):** ¿Cada clase/función tiene una única y bien definida responsabilidad?
    -   **[ ] O (Open/Closed):** ¿Se puede extender la funcionalidad sin modificar el código existente? (ej. usando inyección de dependencias, middlewares).
    -   **[ ] L (Liskov Substitution):** Si usas herencia, ¿pueden las clases hijas sustituir a las padres sin romper la lógica?
    -   **[ ] I (Interface Segregation):** ¿Son las interfaces (o tipos en TS) específicas para el cliente que las usa, en lugar de ser genéricas y masivas?
    -   **[ ] D (Dependency Inversion):** ¿Depende el código de abstracciones (interfaces, types) en lugar de implementaciones concretas?
-   **[ ] Bajo Acoplamiento, Alta Cohesión:** ¿Están los módulos lo más independientes posible? ¿La lógica dentro de un módulo está fuertemente relacionada?
-   **[ ] Patrones de Diseño:** ¿Se utilizan patrones de diseño de forma apropiada y justificada? (ej. Repository para abstraer la BD, Factory para crear objetos complejos, etc.). No sobre-diseñar.

## 2. Calidad del Código y Legibilidad

El código se lee más veces de las que se escribe.

-   **[ ] Nomenclatura Clara:** ¿Son los nombres de variables, funciones y clases descriptivos y sin ambigüedades? (ej. `isUserAuthenticated` en lugar de `flag`).
-   **[ ] Funciones Pequeñas y Puras:** ¿Las funciones son cortas, hacen una sola cosa y (siempre que sea posible) son puras (misma entrada, misma salida, sin efectos secundarios)?
-   **[ ] Evitar "Magic Numbers/Strings":** ¿Están los valores fijos (IDs, configuraciones, strings de estado) definidos como constantes con nombres descriptivos?
-   **[ ] Código Auto-documentado:** ¿Es el código tan claro que no necesita comentarios para explicar *qué* hace?
-   **[ ] Comentarios con Propósito:** ¿Se usan los comentarios solo para explicar el *porqué* de una decisión compleja o un workaround, no para parafrasear el código?
-   **[ ] Consistencia de Estilo:** ¿Se sigue un estilo de código uniforme en todo el proyecto? (Forzado automáticamente con **ESLint** y **Prettier**).
-   **[ ] Manejo de Asincronía:** ¿Se usa `async/await` de forma consistente? ¿Se manejan correctamente los errores en promesas y se evita el `Promise Hell`?

## 3. Correctitud y Fiabilidad

El código debe hacer lo que se espera, siempre.

-   **[ ] Manejo de Errores Exhaustivo:**
    -   ¿Se usa `try...catch` en operaciones que pueden fallar (I/O, red, BD)?
    -   ¿Se crean y lanzan errores específicos y descriptivos en lugar de `Error` genéricos?
    -   ¿Existe un middleware global en el backend para capturar errores no controlados y devolver una respuesta 500 consistente?
    -   En el frontend, ¿hay "Error Boundaries" en React para evitar que un componente roto tumbe toda la app?
-   **[ ] Validación de Entradas Robusta (Usando Zod):**
    -   **Backend:** ¿Se valida CADA dato que entra a la API (body, params, query) antes de procesarlo?
    -   **Frontend:** ¿Se valida la data de los formularios antes de enviarla al backend?
    -   **Shared:** ¿Se reutilizan los esquemas de Zod entre cliente y servidor para garantizar consistencia?
-   **[ ] Manejo de Casos Borde (Edge Cases):** ¿Se han considerado y manejado estados inesperados o poco comunes? (ej. listas vacías, `null` o `undefined` en variables, entradas con formato extraño, cero en divisiones).
-   **[ ] Idempotencia:** En operaciones críticas (ej. crear un pago), ¿está el sistema preparado para que si la misma petición se envía varias veces, solo se procese una vez?

## 4. Rendimiento

Una funcionalidad correcta pero lenta es una mala experiencia de usuario.

-   **[ ] Algoritmos y Estructuras de Datos Eficientes:** ¿Se eligió la estructura de datos correcta para el problema? (ej. `Map/Set` para búsquedas rápidas vs `Array`).
-   **[ ] Consultas a Base de Datos (Backend):**
    -   ¿Se evitan las consultas N+1? (Usar `include` en Prisma).
    -   ¿Se usan los índices de la base de datos de forma efectiva?
    -   ¿Se seleccionan solo los campos necesarios (`select` en Prisma)?
-   **[ ] Optimización de Renderizado (Frontend):**
    -   ¿Se usa `React.memo` para componentes que no deben re-renderizarse innecesariamente?
    -   ¿Se usan `useCallback` y `useMemo` para memorizar funciones y valores costosos?
    -   ¿Se evita colocar estado en componentes de alto nivel si solo se usa en sub-árboles? (Prefiere composición o Zustand/Context).
-   **[ ] Carga Eficiente (Frontend):**
    -   ¿Se usa `React.lazy()` para componentes pesados o rutas? (Code Splitting).
    -   ¿Están las imágenes optimizadas y se usa carga diferida (lazy loading)?
    -   ¿Es el tamaño final del "bundle" de la aplicación lo más pequeño posible?

## 5. Seguridad

No es una opción, es un requisito.

-   **[ ] Prevención de OWASP Top 10:**
    -   **[ ] Inyección:** ¿Se usa un ORM (Prisma) que previene SQL Injection? ¿Se sanitizan las entradas para prevenir XSS?
    -   **[ ] Autenticación Rota:** ¿Se almacenan las contraseñas con hash y salt? ¿Se invalidan las sesiones al hacer logout?
    -   **[ ] Control de Acceso Roto:** ¿Se verifica en el backend que el usuario autenticado tiene permiso para acceder/modificar un recurso específico? (No confiar nunca en el cliente).
-   **[ ] Manejo de Secretos:** ¿Están todas las claves de API, secretos de JWT y credenciales de BD en variables de entorno (`.env`) y NUNCA hardcodeadas en el código? ¿Está `.env` en el `.gitignore`?
-   **[ ] Dependencias Seguras:** ¿Se auditan las dependencias (`npm audit`) regularmente para encontrar y parchear vulnerabilidades conocidas?

## 6. Pruebas (Testing)

Si no está probado, está roto.

-   **[ ] Cobertura Adecuada:** ¿Hay una buena mezcla de pruebas unitarias, de integración y E2E?
-   **[ ] Pruebas Unitarias:** ¿Prueban una sola cosa, son rápidas y no dependen de sistemas externos (BD, red)? Usar mocks/stubs.
-   **[ ] Pruebas de Integración:** ¿Verifican que varios módulos funcionan bien juntos? (ej. un controller que llama a un service y escribe en una BD de prueba).
-   **[ ] Pruebas Claras:** ¿Es fácil entender qué prueba cada test y por qué falla cuando lo hace?
-   **[ ] Casos de Prueba:** ¿Cubren el "camino feliz" (happy path), los casos de error y los casos borde?
