# 🖨️ Toners App

Bienvenido al repositorio oficial de **Toners App**. Esta es una aplicación móvil multiplataforma desarrollada con React Native y el framework Expo. La aplicación está diseñada para ofrecer una experiencia de usuario rápida, robusta y dinámica, con una arquitectura moderna que permite escalabilidad y un excelente rendimiento en dispositivos iOS y Android.

## 🚀 Tecnologías Principales (Tech Stack)

La aplicación hace uso de un conjunto moderno de herramientas y librerías para garantizar eficiencia y mantenibilidad:

- **Core & Framework:** React (19.2.0), React Native (0.83.2) y Expo (~55.0.0). Se aprovecha la nueva arquitectura de React Native (`newArchEnabled: true`).
- **Navegación:** React Navigation v7 (Bottom Tabs, Drawer, y Native Stack) para un flujo de navegación fluido e intuitivo entre pantallas.
- **Gestión de Estado y Datos:** `@tanstack/react-query` para la obtención, almacenamiento en caché y sincronización de datos con el backend (API). Se complementa con `AsyncStorage` para almacenamiento local de sesiones y preferencias.
- **Internacionalización (i18n):** `i18next` y `react-i18next` para el manejo de múltiples idiomas, permitiendo escalar la app a diferentes regiones de forma sencilla.
- **UI / UX y Estilos:** 
  - `react-native-paper` para componentes estilizados basados en Material Design.
  - Componentes avanzados para mejorar el aspecto visual como `expo-linear-gradient` y `react-native-svg`.
  - Transiciones y animaciones complejas usando `react-native-reanimated` y gestos con `react-native-gesture-handler`.
- **Integraciones Nativas y Extra:**
  - Mapas: `react-native-maps` para visualización y selección de ubicaciones (ej. sucursales, envíos).
  - Autenticación: Uso de `react-native-otp-textinput` para validación por código.
  - Analíticas: `posthog-react-native` para la medición de eventos y métricas de uso de los usuarios dentro de la app.

## 📁 Estructura del Proyecto

El código fuente está altamente modularizado. Dentro del directorio principal, la lógica reside fundamentalmente en la carpeta `src/`:

```text
toners-app/
│
├── src/
│   ├── assets/              # Imágenes, iconos, fuentes y recursos estáticos
│   ├── commonComponents/    # Componentes base, reutilizables en toda la app (Botones, Inputs, Modales genéricos)
│   ├── components/          # Componentes específicos de una característica o vista
│   ├── config/              # Configuraciones de la plataforma, variables de entorno y API keys
│   ├── constant/            # Variables estáticas, strings repetitivos, códigos de color globales y rutas
│   ├── context/             # Proveedores de estado global mediante React Context
│   ├── data/                # Mock data de prueba y catálogos estáticos no dependientes de la API
│   ├── drawer/              # Lógica y vistas pertenecientes al menú lateral (Drawer)
│   ├── hooks/               # Custom Hooks de React para abstraer lógica (ej. useAuth, useCart)
│   ├── myTab/               # Configuración y estilos de la barra de navegación inferior (Bottom Tabs)
│   ├── navigation/          # Definición de rutas, Stacks y validación de permisos de pantallas
│   ├── screens/             # Vistas principales donde se orquestan los componentes (Home, Checkout, Profile)
│   ├── services/            # Funciones asíncronas para el consumo de la API REST (Axios)
│   ├── style/               # Archivos que contienen reglas de diseño global, tipografías y métricas base
│   ├── themes/              # Gestión de los temas visuales de la app (Light/Dark mode)
│   └── utils/               # Funciones de ayuda generales (formato de fechas, validaciones de email, etc.)
│
├── App.tsx                  # Componente raíz que envuelve la app con los Providers
├── app.json                 # Configuración general de Expo (Splash screen, nombres de la app, iconos, plataforma)
├── babel.config.js          # Configuración del compilador para alias y plugins de reanimated
└── package.json             # Registro de dependencias y scripts para línea de comandos
```

## 🛠️ Guía de Inicio (Getting Started)

### Prerrequisitos

Para poder correr este proyecto de forma local, asegúrate de contar con:
1. [Node.js](https://nodejs.org/en/) (v18 o superior).
2. [Yarn](https://yarnpkg.com/) (Instalable globalmente mediante `npm install -g yarn`).
3. Herramientas nativas de desarrollo: Xcode y Simulador iOS (solo en Mac), o Android Studio y Emulador.
4. CLI de Expo CLI y opcionalmente EAS CLI.

### Instalación

1. Clona este repositorio en tu máquina local.
2. Posiciónate en la carpeta del root y descarga todas las dependencias del proyecto ejecutando:

   ```bash
   yarn install
   ```

### Correr la Aplicación

Para iniciar el servidor de desarrollo (bundler) de Expo, corre:

```bash
yarn start
```
* **En iOS:** Pulsa la tecla `i` dentro de la terminal para iniciar el proyecto en tu simulador iOS.
* **En Android:** Pulsa la tecla `a` para iniciar en un emulador o dispositivo Android conectado.
* **WebApp:** Pulsa la tecla `w` para testear compatibilidad en la web si está activa.

Para ejecutar la aplicación con un cliente de desarrollo personalizado (dev-client), utiliza:

```bash
yarn start-dev-client
```

## 📜 Scripts Útiles y Herramientas

El entorno cuenta con varios comandos predefinidos en `package.json`:

- `yarn start` - Levanta Metro Bundler para iniciar el entorno de pruebas local.
- `yarn android` / `yarn ios` - Atajos directos para levantar la app en la plataforma deseada.
- `yarn clean` - Invoca Biome (`@biomejs/biome`) para formatear, inspeccionar código y aplicar fixeos automáticos de buena práctica, asegurando la consistencia en el proyecto (Clean Code).

## 📦 Despliegue y Construcción (Build & Release)

La app está alineada con las herramientas de la nube de **Expo Application Services (EAS)** para eficientar el proceso de construcción y entrega.

### Configuración Inicial de EAS
Si vas a realizar builds nuevos, es necesario estar autenticado:
```bash
eas login
```

### Generación de Binarios (.ipa / .aab)
Dependiendo de la plataforma configurada, puedes lanzar un build remoto hacia los servidores de Expo:
```bash
eas build --platform ios
eas build --platform android
```
*(Todos los perfiles de certificado y provisioning están gestionados a través de tu cuenta de Expo)*

### Actualizaciones en Tiempo Real (OTA Updates)
Para lanzar fixes rápidos o cambios en JavaScript/Assets sin esperar revisión de tiempo en las tiendas de Apple o Google, la app admite actualizaciones "Over-The-Air":
```bash
eas update --branch production
```

## 📍 Consideraciones de Arquitectura y Configuración

- **`app.json`**: En este archivo está establecida la información vital para los binarios como el Bundle Identifier de iOS (`com.juansvivanco.toners`) y de Android (`com.tonersec.toners`). 
- **Google Maps**: La integración está definida a nivel configuración para Android con su API Key correspondiente, fundamental en las características de ubicación de la app (ej. flujos de Checkout o visualización de sucursales). 
- **Calidad del Código**: Como buena práctica antes de crear un PR, se recomienda ejecutar `yarn clean` y asegurarse de respetar los estándares, no dejar comentarios de debug (`console.log`) en código de producción, y empaquetar de forma atómica en componentes cualquier elemento que crezca demasiado.

---
*Desarrollado con altos estándares, siempre iterando para una mejor experiencia de usuario.*
