# Guía Maestra: Algoritmos y Estructuras de Datos para la Entrevista

Este documento es una guía práctica para entender qué estructura de datos y algoritmo usar en diferentes escenarios, usando el proyecto de e-commerce como caso de estudio. El objetivo es prepararte para explicar estas decisiones en una entrevista técnica.

## Principio Fundamental: Las "Trade-offs"

En una entrevista, la palabra clave es **"trade-off"** (compensación/intercambio). No existe la "mejor" estructura o algoritmo para todo. La elección correcta depende del problema específico, y debes justificarla en términos de:

*   **Complejidad Temporal (Time Complexity):** ¿Qué tan rápido es? (Big O: O(1), O(log n), O(n), O(n log n), O(n²), etc.)
*   **Complejidad Espacial (Space Complexity):** ¿Cuánta memoria usa?
*   **Facilidad de implementación y mantenimiento.**

---

## Escenario 1: Almacenar y Buscar un producto por su ID

*   **Problema:** Tienes miles de productos y necesitas acceder a uno específico de forma casi instantánea usando su `id` o `sku`.

*   **Estructura de Datos Recomendada:** **Hash Map** (en JavaScript, `Map` o un `Object`).

*   **Algoritmo:** Acceso directo por clave.

*   **Explicación para la Entrevista:**
    > "Para almacenar y recuperar datos por un identificador único, como un ID de producto, un **Hash Map** es la estructura ideal. Ofrece una complejidad temporal promedio de **O(1)** (constante) para inserciones, eliminaciones y búsquedas. Esto se debe a que la clave (el ID) se convierte en un índice a través de una función de hash, permitiendo un acceso casi directo a la ubicación en memoria del objeto del producto. Usar un Array requeriría iterar sobre él, resultando en una búsqueda de **O(n)**, lo cual es ineficiente para grandes volúmenes de datos."

*   **Cómo se implementa (Ejemplo en JS):
    ```javascript
    // Los productos que vienen de la base de datos (un array)
    const productsArray = [{ id: 'abc', name: 'Laptop' }, { id: 'def', name: 'Mouse' }];

    // Los convertimos a un Map para acceso rápido
    const productsMap = new Map(productsArray.map(p => [p.id, p]));

    // Búsqueda O(1)
    const myProduct = productsMap.get('abc'); // Devuelve { id: 'abc', name: 'Laptop' } casi al instante
    ```

---

## Escenario 2: Mostrar productos ordenados por precio o nombre

*   **Problema:** En la página de categoría, necesitas mostrar los productos ordenados de más barato a más caro, o alfabéticamente.

*   **Estructura de Datos Recomendada:** **Array (o Lista)**.

*   **Algoritmo:** **Algoritmos de Ordenamiento (Sorting)**. Por ejemplo, `Timsort` o `Quicksort` (los que usan los motores de JS en `Array.prototype.sort()`).

*   **Explicación para la Entrevista:**
    > "Cuando la necesidad es presentar una colección de elementos en un orden específico, un **Array** es la estructura base. Para ordenarlo, utilizamos un algoritmo de ordenamiento. El método nativo `.sort()` de JavaScript es altamente optimizado. Su complejidad es típic.md de **O(n log n)**, que es muy eficiente. Es importante proveer una función de comparación para definir el criterio de ordenamiento (por precio, por nombre, etc.). Aunque podría cargar todos los datos y ordenarlos en el cliente, para grandes datasets es mejor delegar el ordenamiento a la base de datos, que tiene índices optimizados para esta tarea."

*   **Cómo se implementa (Ejemplo en JS):
    ```javascript
    const products = [
        { name: 'Laptop', price: 1200 },
        { name: 'Mouse', price: 25 },
        { name: 'Keyboard', price: 75 }
    ];

    // Ordenar por precio (ascendente) - O(n log n)
    products.sort((a, b) => a.price - b.price);
    ```

---

## Escenario 3: Implementar un Carrito de Compras

*   **Problema:** Un usuario agrega productos al carrito. Si agrega el mismo producto dos veces, no debe haber dos entradas, sino que la cantidad debe aumentar.

*   **Estructura de Datos Recomendada:** **Hash Map** (donde la clave es el `productId` y el valor es `{ product, quantity }`).

*   **Explicación para la Entrevista:**
    > "Un carrito de compras se implementa eficientemente con un **Hash Map**. La clave es el ID del producto. Esto previene duplicados y permite actualizar la cantidad de un producto existente en tiempo **O(1)**. Si usáramos un Array, cada vez que agregamos un producto tendríamos que recorrer el array (O(n)) para verificar si ya existe, lo cual es lento. Con el Hash Map, la verificación y actualización son instantáneas."

*   **Cómo se implementa (Ejemplo en JS):
    ```javascript
    const cart = new Map();
    const productToAdd = { id: 'abc', name: 'Laptop', price: 1200 };

    function addToCart(product) {
        if (cart.has(product.id)) {
            // Actualización O(1)
            const item = cart.get(product.id);
            item.quantity++;
        } else {
            // Inserción O(1)
            cart.set(product.id, { product: product, quantity: 1 });
        }
    }

    addToCart(productToAdd);
    addToCart(productToAdd);
    // cart.get('abc').quantity será 2
    ```

---

## Escenario 4: Representar Categorías y Sub-categorías de Productos

*   **Problema:** Tienes una jerarquía: "Electrónica" -> "Computadoras" -> "Laptops". Necesitas modelar esta relación y quizás mostrarla en un menú desplegable (breadcrumb).

*   **Estructura de Datos Recomendada:** **Árbol (Tree)**.

*   **Algoritmo:** **Recorridos de Árbol (Tree Traversal)**, como **DFS (Depth-First Search)** o BFS (Breadth-First Search).

*   **Explicación para la Entrevista:**
    > "La relación jerárquica entre categorías y subcategorías se modela naturalmente con una estructura de **Árbol**, donde cada nodo es una categoría que puede tener nodos hijos. Para procesar o mostrar esta jerarquía, usamos algoritmos de recorrido. Un recorrido **DFS (Búsqueda en Profundidad)**, implementado a menudo con **recursividad**, es ideal para renderizar un menú, ya que explora una rama completa antes de pasar a la siguiente. Esto permite construir la ruta completa (ej. `Electrónica > Computadoras > Laptops`) de manera muy intuitiva."

*   **Cómo se implementa (Ejemplo en JS):
    ```javascript
    const categoryTree = {
        name: 'Electrónica',
        children: [
            {
                name: 'Computadoras',
                children: [{ name: 'Laptops', children: [] }]
            },
            { name: 'Celulares', children: [] }
        ]
    };

    // Función recursiva (DFS) para imprimir todas las categorías
    function printCategories(node) {
        console.log(node.name);
        for (const child of node.children) {
            printCategories(child); // Llamada recursiva
        }
    }
    ```

---

## Escenario 5: Autocompletado en la Barra de Búsqueda

*   **Problema:** A medida que el usuario escribe "lap", quieres sugerirle "laptop", "lapicero", etc., de forma muy rápida.

*   **Estructura de Datos Recomendada:** **Trie (Prefix Tree)**.

*   **Explicación para la Entrevista:**
    > "Para una función de autocompletado de alto rendimiento, la estructura de datos óptima es un **Trie** o Árbol de Prefijos. En un Trie, cada nodo representa un carácter, y los caminos desde la raíz forman palabras. Al escribir un prefijo, simplemente navegas por el Trie hasta el nodo correspondiente a ese prefijo. Luego, todas las palabras que descienden de ese nodo son tus sugerencias. Esto es mucho más rápido (la complejidad es proporcional a la longitud del prefijo, no al número total de palabras) que filtrar un array de strings con `startsWith()`, que sería O(n*k) donde n es el número de palabras y k la longitud del prefijo."

*   **Concepto:** Un Trie es complejo de implementar en una entrevista, pero es crucial que entiendas y expliques el concepto y sus ventajas sobre una solución más simple como un array.
