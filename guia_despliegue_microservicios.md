# Guía de Uso, Modificación y Despliegue de la API Genérica en Microservicios

Esta guía detalla el funcionamiento de la arquitectura de microservicios dividida en dos proyectos:
1.  **`ConexionGenericaBD`** (Persistencia, Mongoose ORM/ODM, Puerto: `3016`)
2.  **`ReglasNegocioGenerica`** (Validaciones, Reglas de Negocio, Puerto: `3014`)

Explica cómo cambiar la identidad (tema) en ambos proyectos de forma simultánea, las reglas de codificación y cómo realizar el despliegue.

---

## 1. Estructura de Proyectos y Responsabilidades de Archivos

### 📂 `ConexionGenericaBD` (Persistencia Base de Datos)
Este servicio interactúa directamente con MongoDB Atlas usando Mongoose.
*   `config/entityConfig.js`: Contiene solo los datos de esquema requeridos para compilar el modelo de Mongoose (campos, colección y nombre de entidad).
*   `data/initialData.json`: Contiene los 10 registros semilla iniciales que se inyectan a la BD al encender el servidor si la colección está vacía.
*   `models/genericModel.js`: Compila dinámicamente el esquema de Mongoose a partir de la configuración.
*   `index.js`: Inicializa la conexión a Mongoose, realiza el sembrado de base de datos y expone los endpoints internos `/db`, `/db/:id` (GET, POST, PUT, DELETE).

### 📂 `ReglasNegocioGenerica` (Lógica de Negocio y API Gateway)
Este servicio recibe el tráfico de red de los clientes (Postman/Navegador), procesa la lógica y se comunica con el servicio de base de datos. **No contiene dependencia de Mongoose**.
*   `config/entityConfig.js`: Contiene la configuración completa (los 9 campos, funciones de validación `validate()`, métodos de cálculo `calculations.onSave`, `calculations.onList` y `calculations.onItem`, ruta de cálculo especial y mocks de prueba).
*   `controllers/genericController.js`: Llama al microservicio de base de datos vía HTTP fetch y procesa las validaciones, formateo y ordenamiento en lista.
*   `routes/genericRoutes.js`: Define los endpoints REST públicos (GET, POST, PUT, DELETE, y endpoints de cálculo como `/ranking`).
*   `index.js`: Arranca el servidor Express público en el puerto `3014`.
*   `test-api.js`: Script de pruebas de integración que valida el comportamiento del backend completo.

---

## 2. Cómo Cambiar la Identidad o Tema del Proyecto (Paso a Paso)

Si deseas cambiar el tema (ej. de jugadores de fútbol a otra entidad):

### Paso A: Modificar el Servicio de Base de Datos (`ConexionGenericaBD`)
1.  **`config/entityConfig.js`**:
    *   Actualiza el `name` (ej. `"Product"`), `collection` (ej. `"products"`).
    *   Define exactamente los 9 campos en `fields` con sus tipos (`String`, `Number`, `Boolean`).
2.  **`data/initialData.json`**:
    *   Reemplaza los datos con un arreglo JSON de exactamente **10 registros** que coincidan con la estructura de tus 9 campos. Inicializa en `0` o `false` los campos calculados automáticamente.

### Paso B: Modificar el Servicio de Reglas de Negocio (`ReglasNegocioGenerica`)
1.  **`config/entityConfig.js`**:
    *   Alinea el `name`, `collection`, `apiPrefix` (ej. `"/market"`) y `routePath` (ej. `"/products"`).
    *   Copia exactamente la misma estructura de los 9 campos en `fields`.
    *   Escribe las reglas de validación en la función `validate(data)`.
    *   Ajusta las funciones de cálculo dentro de `calculations`:
        *   `onSave(data)`: Lógica aplicada antes de guardar (ej. calcular un valor de descuento y si es apto para envío gratis).
        *   `onList(items)`: Lógica de colección (ej. ordenar por precio y calcular el ranking o promedio general).
    *   Define la ruta especial `listCalculationPath` (ej. `"/ranking"` o `"/average"`).
    *   Ajusta los mocks de prueba `testMockData` y `testUpdateMockData` para que coincidan con los nuevos campos de datos.

> [!WARNING]
> Ambos archivos `config/entityConfig.js` (tanto el de `ConexionGenericaBD` como el de `ReglasNegocioGenerica`) deben tener exactamente la misma definición de atributos en la propiedad `fields`. Si hay discrepancias, la base de datos omitirá los campos o la API fallará por discrepancias de validación.

---

## 3. Reglas Estrictas de Codificación

Al interactuar con la Inteligencia Artificial en una nueva conversación, indícale que cumpla estas reglas obligatorias:
1.  **Absolutamente nada de comentarios**: Está prohibido incluir comentarios de línea (`//`), bloque (`/* */`) o JSDoc en los archivos de Javascript.
2.  **Código 100% en inglés**: Todas las variables, nombres de funciones, clases, colecciones y mensajes de la consola de Express deben escribirse en inglés (con excepción de campos de cálculo si el examen lo solicita en español, como `año` o `goles`).
3.  **Programación Orientada a Objetos**: El servidor y los controladores deben estar estructurados en clases y métodos legibles.
4.  **Principios SOLID**: Mantener responsabilidades únicas (la persistencia en el servicio A y la lógica/validación en el servicio B).
5.  **RESTful**: Los endpoints públicos y privados deben estructurarse de acuerdo al estándar REST utilizando los métodos HTTP adecuados (GET, POST, PUT, DELETE).
