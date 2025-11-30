Una aplicación meteorológica progresiva (PWA ready) construida con **Vanilla JavaScript Moderno**. Se destaca por su arquitectura modular, optimización de rendimiento mediante caché local y una interfaz de usuario dinámica que reacciona a las condiciones del clima.

No utiliza frameworks, demostrando dominio del DOM, APIs asíncronas y gestión de estado en el navegador.

## 🚀 Características Principales

### 🧠 Lógica y Rendimiento
* **Estrategia "Cache-First":** Implementación de un sistema de caché en `localStorage` con un **TTL (Time To Live)** de 15 minutos. Reduce las peticiones a la API y permite carga instantánea en búsquedas recurrentes.
* **Arquitectura Modular (ES Modules):** Separación estricta de responsabilidades:
    * `api.js`: Lógica de negocio, fetch y caché.
    * `main.js`: Manipulación del DOM y eventos.
    * `weather-codes.js`: Diccionarios de datos estáticos.
* **Optimización de Red:** Uso de `DNS Prefetching` y peticiones filtradas para recuperar solo los bytes necesarios.

### 🎨 Experiencia de Usuario (UX)
* **Fondos Dinámicos:** La atmósfera de la app cambia visualmente (Soleado, Nublado, Lluvia, Nieve) según el código WMO recibido.
* **Pronóstico Extendido:** Visualización de tarjetas para los próximos 5 días con temperaturas máximas/mínimas.
* **Historial Persistente:** Acceso rápido a las últimas 4 ciudades buscadas (guardadas en el navegador).
* **Feedback Visual:** Indicadores de carga (Loaders) y manejo de errores amigable.

## 🛠️ Tecnologías Utilizadas

* **Frontend:** HTML5, CSS3 (Variables, Grid, Flexbox), JavaScript (ES6+).
* **API:** [Open-Meteo](https://open-meteo.com/) (Geocoding & Weather Forecast).
* **Testing:** Jest (Pruebas unitarias y mocks de API).
* **Herramientas:** NPM, Git.

## 📂 Estructura del Proyecto

```
weather-app/
├── src/
│   ├── css/
│   │   └── styles.css       # Estilos reactivos y variables
│   ├── js/
│   │   ├── api.js           # Lógica de Fetch + Sistema de Caché
│   │   ├── main.js          # Controlador de UI y Eventos
│   │   └── weather-codes.js # Helper de traducción WMO
│   └── index.html           # Entry point (DNS Prefetching incluido)
├── tests/
│   └── api.test.js          # Suite de pruebas con Jest
├── package.json
└── README.md
```

## 🚀 Instalación y Ejecución

### Prerrequisitos
* Un navegador web moderno (Chrome, Firefox, Edge).
* **Node.js** (solo necesario si deseas ejecutar los tests).
* Una extensión de servidor local (como **Live Server** en VS Code) o `npx serve`.

### ⚡ Pasos

1.  **Clonar el repositorio:**
    ```bash
    git clone https://github.com/JorgeFYA/weather-app.git
    cd weather-app-js
    ```

2.  **Instalar dependencias (para Testing):**
    ```bash
    npm install
    ```

3.  **Ejecutar la Aplicación:**
    ⚠️ **Importante:** Al usar *ES Modules*, no puedes abrir el archivo `index.html` directamente desde el explorador de archivos (protocolo `file://`). Debes servirlo por HTTP.
    
    * **Opción A (VS Code):** Instala la extensión "Live Server", haz clic derecho en `src/index.html` y selecciona "Open with Live Server".
    * **Opción B (Terminal):**
        ```bash
        npx serve src
        ```

## 🧪 Ejecución de Pruebas

El proyecto utiliza **Jest** para validar la lógica de conexión con la API y el manejo de errores.

```bash
npm test